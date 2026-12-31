const bcrypt = require('bcrypt');
const { User } = require('../models');
const {emailOf,passwordOf} = require('./auth.service');
async function bootstrapAdmin(){
  if(!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;
  const email=emailOf(process.env.ADMIN_EMAIL);
  if(await User.count({where:{role:'admin'}})) return;
  // Do not elevate an existing account just because the email matches.
  if(await User.findOne({where:{email}})) throw new Error('Bootstrap admin email already exists; use the create-admin command');
  await User.create({fullName:process.env.ADMIN_NAME||'Campus Administrator',email,passwordHash:await bcrypt.hash(passwordOf(process.env.ADMIN_PASSWORD),12),role:'admin'});
  console.log('Initial administrator created');
}
module.exports={bootstrapAdmin};
