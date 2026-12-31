const { Club, ClubMember, User, sequelize } = require('../models');
const { fail,id,str } = require('../utils/validation');
async function createClub(name,description) {return Club.create({name:str(name,'club name'),description:str(description,'description',5000,false)});}
async function addMember(userId,clubId,role='member') {
  userId=id(userId);clubId=id(clubId);
  if(!['president','secretary','member'].includes(role)) fail(400,'Invalid membership role');
  return sequelize.transaction(async t=>{
    const u=await User.findByPk(userId,{transaction:t});
    if(!u || u.role!=='club') fail(400,'Assign the club role to this user first');
    if(!await Club.findByPk(clubId,{transaction:t})) fail(404,'Club not found');
    const [member]=await ClubMember.findOrCreate({where:{userId,clubId},defaults:{role},transaction:t});
    await member.update({role},{transaction:t});return member;
  });
}
const getClubMembers = clubId => ClubMember.findAll({where:{clubId:id(clubId)},include:[{model:User,attributes:['id','fullName','email','role']}]});
const getMyClubs = async userId => (await ClubMember.findAll({where:{userId},include:[Club]})).map(m=>m.Club);
async function removeMember(clubId,userId) {await ClubMember.destroy({where:{clubId:id(clubId),userId:id(userId)}});}
module.exports = {createClub,addMember,getClubMembers,getMyClubs,removeMember};
