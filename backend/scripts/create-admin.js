require('dotenv').config();
const bcrypt=require('bcrypt');
const {User,sequelize}=require('../src/models');
const {emailOf,passwordOf}=require('../src/services/auth.service');
(async()=>{
  const email=emailOf(process.env.ADMIN_EMAIL),password=passwordOf(process.env.ADMIN_PASSWORD);
  await sequelize.authenticate(); await sequelize.sync();
  const existing=await User.findOne({where:{email}});
  if(existing) throw new Error('Account already exists; use an existing admin to change its role');
  await User.create({fullName:process.env.ADMIN_NAME || 'Campus Administrator',email,passwordHash:await bcrypt.hash(password,12),role:'admin'});
  console.log('Admin created');
})().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>sequelize.close());
