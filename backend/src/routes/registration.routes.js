const express = require('express');
const router = express.Router();
const controller = require('../controllers/registration.controller');
const { authenticateJWT, authorizeRoles } = require('../middleware/auth.middleware');

router.post('/', authenticateJWT, authorizeRoles('student'), controller.register);
router.post('/:eventId/cancel', authenticateJWT, authorizeRoles('student'), controller.cancel);
router.get('/my', authenticateJWT, controller.myRegistrations);

module.exports = router;
