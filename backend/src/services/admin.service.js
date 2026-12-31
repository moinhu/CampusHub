const { User, Club, Venue, Event, Registration, Attendance, sequelize } = require('../models');
const { Op } = require('sequelize');
const { fail,id,str } = require('../utils/validation');
const { publicUser } = require('./auth.service');
const listUsers = () => User.findAll({attributes:['id','fullName','email','role'],order:[['fullName','ASC']]});
async function updateUserRole(userId, role, actorId) {
  if (!['student','club','faculty','admin'].includes(role)) fail(400,'Invalid role');
  if (Number(userId) === actorId) fail(409,'You cannot change your own role');
  const user = await User.findByPk(id(userId));
  if (!user) fail(404,'User not found');
  await user.update({role});
  return publicUser(user);
}
const listClubs = () => Club.findAll({order:[['name','ASC']]});
async function deleteClub(clubId) {
  return sequelize.transaction(async t => {
    const club = await Club.findByPk(id(clubId),{transaction:t,lock:t.LOCK.UPDATE});
    if (!club) fail(404,'Club not found');
    if (await Event.count({where:{clubId:club.id},transaction:t})) fail(409,'Clubs with event history cannot be deleted');
    await club.destroy({transaction:t}); return true;
  });
}
const listVenues = () => Venue.findAll({order:[['name','ASC']]});
const createVenue = (name,capacity,location) => Venue.create({name:str(name,'venue name'),capacity:id(capacity,'capacity'),location:str(location,'location',255,false)});
const pendingEvents = () => Event.findAll({where:{status:'pending'},include:[Club,Venue],order:[['startTime','ASC']]});
async function campusStats() {
  const [totalEvents,totalUsers,totalClubs,totalRegistrations,totalAttendance] = await Promise.all([
    Event.count({where:{status:'approved'}}),User.count(),Club.count(),Registration.count({where:{status:{[Op.ne]:'cancelled'}}}),Attendance.count()
  ]);
  return {totalEvents,totalUsers,totalClubs,totalRegistrations,totalAttendance};
}
const dayKey = value => new Date(value).toLocaleDateString('en-CA',{timeZone:process.env.CAMPUS_TIME_ZONE || 'Asia/Kolkata'});
async function dailyEventHeatmap() {
  const events = await Event.findAll({where:{status:'approved'},attributes:['startTime'],order:[['startTime','ASC']]});
  return events.reduce((result,e) => { const day=dayKey(e.startTime); result[day]=(result[day]||0)+1;return result; },{});
}
async function charts() {
  const roles = {};
  for (const role of ['student','club','faculty','admin']) roles[role]=await User.count({where:{role}});
  const eventsByCategory = [];
  for (const category of ['Technical','Cultural','Sports','Fest','Workshop']) eventsByCategory.push({category,count:await Event.count({where:{mode:category,status:'approved'}})});
  const days = {};
  for(let i=6;i>=0;i--) days[dayKey(Date.now()-i*86400000)]=0;
  const regs = await Registration.findAll({where:{createdAt:{[Op.gte]:new Date(Date.now()-7*86400000)}},attributes:['createdAt']});
  for(const r of regs) { const d=dayKey(r.createdAt); if(d in days) days[d]++; }
  return {roles,eventsByCategory,registrationsDaily:Object.entries(days).map(([day,count])=>({day,count}))};
}
module.exports = { listUsers,updateUserRole,listClubs,deleteClub,listVenues,createVenue,pendingEvents,campusStats,dailyEventHeatmap,charts };
