const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { fail, str } = require('../utils/validation');
const publicUser = u => ({ id: u.id, fullName: u.fullName, email: u.email, role: u.role });
const tokenFor = u => jwt.sign({ id: u.id, kind: 'session' }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
function emailOf(value) {
  const email = str(value, 'email').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, 'Invalid email address');
  return email;
}
function passwordOf(value) {
  if (typeof value !== 'string' || value.length < 8 || Buffer.byteLength(value) > 72) fail(400, 'Password must contain at least 8 characters and at most 72 bytes');
  return value;
}
async function registerUser(body) {
  const fullName = str(body.fullName, 'name');
  const email = emailOf(body.email);
  const password = passwordOf(body.password);
  if (body.role && body.role !== 'student') fail(403, 'Only student accounts can be created publicly');
  if (await User.findOne({ where: { email } })) fail(409, 'Email already registered');
  const u = await User.create({ fullName, email, passwordHash: await bcrypt.hash(password, 12), role: 'student' });
  return { user: publicUser(u), token: tokenFor(u) };
}
async function authenticate(body) {
  const email = emailOf(body.email);
  if (typeof body.password !== 'string' || Buffer.byteLength(body.password) > 72) fail(400, 'Invalid email or password');
  const u = await User.findOne({ where: { email } });
  if (!u || !await bcrypt.compare(body.password, u.passwordHash)) fail(401, 'Invalid email or password');
  return { user: publicUser(u), token: tokenFor(u) };
}
module.exports = { registerUser, authenticate, publicUser, emailOf, passwordOf };
