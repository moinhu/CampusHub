const { Event, Registration, Attendance, Club, Venue, User } = require('../models');
const { managedEvent, clubIds } = require('./access.service');
const userInclude = { model: User, attributes: ['id','fullName','email','role'] };
async function getMyClubEvents(user) {
  const ids = await clubIds(user);
  return Event.findAll({ where: ids === null ? {} : {clubId: ids}, include: [Venue,Club], order: [['startTime','ASC']] });
}
async function getEventRegistrations(eventId,user) {
  const ev = await managedEvent(user,eventId);
  return Registration.findAll({where:{eventId:ev.id},attributes:{exclude:['qrCode']},include:[userInclude]});
}
async function getEventAttendance(eventId,user) {
  const ev = await managedEvent(user,eventId);
  return Attendance.findAll({where:{eventId:ev.id},include:[userInclude]});
}
async function getEventStats(eventId,user) {
  const ev = await managedEvent(user,eventId);
  const result = {};
  for (const status of ['confirmed','waitlisted','cancelled']) result[status] = await Registration.count({where:{eventId:ev.id,status}});
  result.attended = await Attendance.count({where:{eventId:ev.id}});
  return result;
}
module.exports = { getMyClubEvents,getEventRegistrations,getEventAttendance,getEventStats };
