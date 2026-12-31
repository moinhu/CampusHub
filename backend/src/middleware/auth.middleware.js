const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { publicUser } = require('../services/auth.service');
async function authenticateJWT(req, res, next) {
  const token = /^Bearer (\S+)$/i.exec(req.headers.authorization || '')?.[1];
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }); }

  catch { return res.status(401).json({ error: 'Session expired or invalid' }); }
  if (payload.kind !== 'session' || !Number.isInteger(payload.id)) return res.status(401).json({ error: 'Invalid session' });
  try {
    const u = await User.findByPk(payload.id);
    if (!u) return res.status(401).json({ error: 'User not found' });
    req.user = publicUser(u);
    next();
  } catch (err) { next(err); }
}
const optionalAuth = (req, res, next) => req.headers.authorization ? authenticateJWT(req, res, next) : next();
const authorizeRoles = (...roles) => (req, res, next) => !req.user
  ? res.status(401).json({ error: 'Authentication required' })
  : !roles.includes(req.user.role) ? res.status(403).json({ error: 'Insufficient permissions' }) : next();
module.exports = { authenticateJWT, authorizeRoles, optionalAuth };
