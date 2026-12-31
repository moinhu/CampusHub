const { markAttendance } = require('../services/attendance.service');
const dashboard = require('../services/clubDashboard.service');
exports.scan = async (req,res) => res.json({message:'Attendance marked', attendance: await markAttendance(req.user,req.body?.token)});
exports.list = async (req,res) => res.json({attendees: await dashboard.getEventAttendance(req.params.id, req.user)});
