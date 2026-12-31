const QRCode = require('qrcode');
const jwt = require('jsonwebtoken');
const { Registration, Event, Venue, Club, Attendance, sequelize } = require('../models');
const { fail, id, str } = require('../utils/validation');
async function pass(userId, eventId) {
  const token = jwt.sign({ kind: 'entry', userId, eventId }, process.env.JWT_SECRET, { algorithm: 'HS256' });
  return QRCode.toDataURL(token);
}
async function registerUser(userId, eventId, submittedAnswers = []) {
  return sequelize.transaction(async t => {
    const event = await Event.findByPk(id(eventId), { transaction: t, lock: t.LOCK.UPDATE });
    if (!event) fail(404, 'Event not found');
    if (event.status !== 'approved' || event.startTime <= new Date() || event.registrationDeadline && event.registrationDeadline <= new Date()) fail(409, 'Registration is closed');
    let reg = await Registration.findOne({ where: { userId, eventId: event.id }, transaction: t });
    if (reg && reg.status !== 'cancelled') return reg;
    const questions = event.registrationFields || [];
    if (!Array.isArray(submittedAnswers) || submittedAnswers.length !== questions.length) fail(400, "Answer all registration questions");
    const answers = questions.map((question,i) => ({question, answer:str(submittedAnswers[i], "answer", 500)}));
    const venue = await Venue.findByPk(event.venueId, { transaction: t });
    const count = await Registration.count({ where: { eventId: event.id, status: 'confirmed' }, transaction: t });
    const status = count < (event.maxRegistrations || venue.capacity) ? 'confirmed' : 'waitlisted';
    const qrCode = status === 'confirmed' ? await pass(userId, event.id) : null;
    if (reg) { await reg.update({ status, qrCode, answers, createdAt: new Date() }, { transaction: t, silent: false }); return reg; }
    return Registration.create({ userId, eventId: event.id, status, qrCode, answers }, { transaction: t });
  });
}
async function cancelRegistration(userId, eventId) {
  return sequelize.transaction(async t => {
    const event = await Event.findByPk(id(eventId), { transaction: t, lock: t.LOCK.UPDATE });
    if (!event) fail(404, 'Event not found');
    const reg = await Registration.findOne({ where: { userId, eventId: event.id }, transaction: t });
    if (!reg) fail(404, 'Registration not found');
    if (reg.status === 'cancelled') return reg;
    if (event.startTime <= new Date() || await Attendance.findOne({ where: { userId, eventId: event.id }, transaction: t })) fail(409, 'Registration cannot be cancelled after the event starts');
    const promote = reg.status === 'confirmed' && event.status === 'approved';
    await reg.update({ status: 'cancelled', qrCode: null }, { transaction: t });
    if (promote) {
      const next = await Registration.findOne({ where: { eventId: event.id, status: 'waitlisted' }, order: [['createdAt','ASC'],['id','ASC']], transaction: t });
      if (next) await next.update({ status: 'confirmed', qrCode: await pass(next.userId, event.id) }, { transaction: t });
    }
    return reg;
  });
}
async function getMyRegistrations(userId) {
  const records = await Registration.findAll({ where: { userId }, include: [{model: Event, include: [Venue,Club]}], order: [['createdAt','DESC']] });
  // Reissue signed passes for legacy registrations without trusting old QR contents.
  return Promise.all(records.map(async r => ({ ...r.toJSON(), qrCode: r.status === 'confirmed' ? await pass(userId, r.eventId) : null })));
}
module.exports = { registerUser, cancelRegistration, getMyRegistrations, pass };
