const auth = require('../services/auth.service');
exports.signup = async (req, res) => res.status(201).json(await auth.registerUser(req.body || {}));
exports.login = async (req, res) => res.json(await auth.authenticate(req.body || {}));
exports.me = (req, res) => res.json({ user: req.user });
