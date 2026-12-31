const { ClubMember, Event } = require('../models');
const { fail, id } = require('../utils/validation');
async function requireClub(user, clubId, transaction) {
  clubId = id(clubId, 'club');
  if (user?.role === 'admin') return clubId;
  if (user?.role !== 'club' || !await ClubMember.findOne({ where: { userId: user.id, clubId }, transaction })) fail(403, 'You are not assigned to this club');
  return clubId;
}
async function managedEvent(user, eventId, transaction, lock = false) {
  const event = await Event.findByPk(id(eventId, 'event'), { transaction, ...(lock ? { lock: transaction.LOCK.UPDATE } : {}) });
  if (!event) fail(404, 'Event not found');
  await requireClub(user, event.clubId, transaction);
  return event;
}
async function clubIds(user) {
  if (user.role === 'admin') return null;
  return (await ClubMember.findAll({ where: { userId: user.id } })).map(m => m.clubId);
}
module.exports = { requireClub, managedEvent, clubIds };
