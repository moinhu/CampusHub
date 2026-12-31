const jwt = require('jsonwebtoken');
const { Attendance, Registration, sequelize } = require('../models');
const { managedEvent } = require('./access.service');
const { fail } = require('../utils/validation');
async function markAttendance(scanner, token) {
  let pass;
  try { pass = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }); } catch { fail(400, 'Invalid entry pass'); }
  if (pass.kind !== 'entry') fail(400, 'Invalid entry pass');
  return sequelize.transaction(async t => {
    const event = await managedEvent(scanner, pass.eventId, t, true);
    const now = new Date();
    if (event.status !== 'approved' || now < event.startTime || now > event.endTime) fail(409, 'Attendance is only open during the approved event');
    const reg = await Registration.findOne({ where: { userId: pass.userId, eventId: event.id }, transaction: t });
    if (!reg || reg.status !== 'confirmed') fail(403, 'No confirmed registration');
    const [record, created] = await Attendance.findOrCreate({ where: {userId: pass.userId, eventId: event.id}, defaults: { scannedBy: scanner.id }, transaction: t });
    if (!created) fail(409, 'Attendance already marked');
    return record;
  });
}
module.exports = { markAttendance };
