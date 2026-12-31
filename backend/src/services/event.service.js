const { Op } = require('sequelize');
const { Event, Venue, Club, EventApproval, Registration, sequelize } = require('../models');
const { fail, id, str, date } = require('../utils/validation');
const { requireClub, managedEvent } = require('./access.service');
const MODES = ['Technical', 'Cultural', 'Sports', 'Fest', 'Workshop'];
const include = [Venue, Club, EventApproval];
async function isVenueAvailable(venueId, startTime, endTime, excludeId, transaction) {
  const where = { venueId, status: { [Op.in]: ['pending', 'approved'] }, startTime: { [Op.lt]: endTime }, endTime: { [Op.gt]: startTime } };
  if (excludeId) where.id = { [Op.ne]: excludeId };
  return !await Event.findOne({ where, transaction });
}
function times(payload) {
  const startTime = date(payload.startTime, 'start time'), endTime = date(payload.endTime, 'end time');
  if (startTime >= endTime || startTime <= new Date()) fail(400, 'Event must start in the future and end after it starts');
  return { startTime, endTime };
}
async function validate(payload, transaction, excludeId) {
  const { startTime, endTime } = times(payload);
  const venueId = id(payload.venueId, 'venue');
  // Serialize bookings by locking the venue row.
  const venue = await Venue.findByPk(venueId, { transaction, lock: transaction.LOCK.UPDATE });
  if (!venue) fail(404, 'Venue not found');
  if (!await isVenueAvailable(venueId, startTime, endTime, excludeId, transaction)) fail(409, 'Venue is already booked for this time');
  const registrationDeadline = payload.registrationDeadline ? date(payload.registrationDeadline, 'registration deadline') : startTime;
  if (registrationDeadline > startTime || registrationDeadline <= new Date()) fail(400, 'Registration deadline must be in the future and no later than event start');
  const maxRegistrations = payload.maxRegistrations ? id(payload.maxRegistrations, 'seat limit') : venue.capacity;
  if (!maxRegistrations || maxRegistrations > venue.capacity) fail(400, 'Seat limit must fit venue capacity');
  const mode = payload.mode;
  if (!MODES.includes(mode)) fail(400, 'Invalid event category');
  let posterUrl = payload.posterUrl || null;
  if (posterUrl && (typeof posterUrl !== 'string' || posterUrl.length > 2800000 || !/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(posterUrl) && !/^https:\/\/[^\s]+$/.test(posterUrl))) fail(400, 'Use a valid image under 2 MB or an HTTPS image URL');
  const fields = payload.registrationFields || [];
  if (!Array.isArray(fields) || fields.length > 8) fail(400, "At most 8 registration questions are allowed");
  const registrationFields = fields.map(f => str(f, "registration question", 150));
  if (new Set(registrationFields).size !== registrationFields.length) fail(400, "Registration questions must be unique");
  return { registrationFields, title: str(payload.title, 'title'), description: str(payload.description, 'description', 10000, false), venueId, startTime, endTime, registrationDeadline, maxRegistrations, mode, posterUrl };
}
async function createEvent(user, payload) {
  return sequelize.transaction(async t => {
    const clubId = await requireClub(user, payload.clubId, t);
    if (!await Club.findByPk(clubId, { transaction: t })) fail(404, 'Club not found');
    const ev = await Event.create({ ...await validate(payload, t), clubId, status: 'pending' }, { transaction: t });
    await EventApproval.create({ eventId: ev.id, status: 'pending' }, { transaction: t });
    return ev;
  });
}
async function updateEvent(user, eventId, payload) {
  return sequelize.transaction(async t => {
    const ev = await managedEvent(user, eventId, t, true);
    if (ev.status === 'cancelled' || ev.startTime <= new Date()) fail(409, 'This event cannot be edited');
    if (await Registration.count({ where: { eventId: ev.id, status: { [Op.ne]: 'cancelled' } }, transaction: t })) fail(409, 'Cancel registrations before editing an event');
    await ev.update({ ...await validate({ ...ev.get(), ...payload }, t, ev.id), status: 'pending' }, { transaction: t });
    await EventApproval.update({ status: 'pending', comment: null, approvedBy: null }, { where: { eventId: ev.id }, transaction: t });
    return ev;
  });
}
async function deleteEvent(user, eventId) {
  return sequelize.transaction(async t => {
    const ev = await managedEvent(user, eventId, t, true);
    if (ev.startTime <= new Date()) fail(409, 'Started events cannot be cancelled');
    await ev.update({ status: 'cancelled' }, { transaction: t });
    await Registration.update({ status: 'cancelled', qrCode: null }, { where: { eventId: ev.id }, transaction: t });
    return ev;
  });
}
async function approveEvent(eventId, approver, approve, comment) {
  if (typeof approve !== 'boolean') fail(400, 'Specify approve as true or false');
  return sequelize.transaction(async t => {
    const ev = await Event.findByPk(id(eventId), { transaction: t, lock: t.LOCK.UPDATE });
    if (!ev) fail(404, 'Event not found');
    if (ev.status !== 'pending' || ev.startTime <= new Date()) fail(409, 'Only upcoming pending events can be reviewed');
    if (approve) {
      await Venue.findByPk(ev.venueId, { transaction: t, lock: t.LOCK.UPDATE });
      if (!await isVenueAvailable(ev.venueId, ev.startTime, ev.endTime, ev.id, t)) fail(409, 'Venue is already booked');
    }
    const status = approve ? 'approved' : 'rejected';
    await ev.update({ status }, { transaction: t });
    const [a] = await EventApproval.findOrCreate({ where: { eventId: ev.id }, transaction: t });
    await a.update({ status, approvedBy: approver.id, comment: str(comment, 'comment', 2000, false) }, { transaction: t });
    return ev;
  });
}
async function getEvents(filter = {}) {
  const where = { status: 'approved' };
  if (filter.clubId) where.clubId = id(filter.clubId);
  if (filter.mode && MODES.includes(filter.mode)) where.mode = filter.mode;
  if (filter.upcomingOnly) where.endTime = { [Op.gt]: new Date() };
  return Event.findAll({ where, include: [Venue, Club], order: [['startTime', 'ASC']] });
}
async function getEvent(eventId, user) {
  const ev = await Event.findByPk(id(eventId), { include });
  if (!ev) fail(404, 'Event not found');
  if (ev.status !== 'approved') {
    if (!user) fail(404, 'Event not found');
    if (!['faculty', 'admin'].includes(user.role)) await requireClub(user, ev.clubId);
  }
  const confirmed = await Registration.count({ where: { eventId: ev.id, status: 'confirmed' } });
  return { ...ev.toJSON(), confirmed, availableSeats: Math.max(0, (ev.maxRegistrations || ev.Venue.capacity) - confirmed) };
}
module.exports = { createEvent, updateEvent, deleteEvent, approveEvent, getEvents, getEvent, isVenueAvailable, times };
