const router = require('express').Router();
const c = require('../controllers/attendance.controller');
const { authenticateJWT, authorizeRoles } = require('../middleware/auth.middleware');
router.use(authenticateJWT, authorizeRoles('club','admin'));
router.post('/mark', c.scan);
router.get('/event/:id', c.list);
module.exports = router;
