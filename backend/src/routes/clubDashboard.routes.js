const express = require('express');
const router = express.Router();

const controller = require('../controllers/clubDashboard.controller');
const { authenticateJWT, authorizeRoles } = require('../middleware/auth.middleware');

// Club dashboard routes (club-only)
router.get('/events', authenticateJWT, authorizeRoles('club','admin'), controller.myEvents);
router.get('/events/:eventId/registrations', authenticateJWT, authorizeRoles('club','admin'), controller.registrations);
router.get('/events/:eventId/attendance', authenticateJWT, authorizeRoles('club','admin'), controller.attendance);
router.get('/events/:eventId/analytics', authenticateJWT, authorizeRoles('club','admin'), controller.analytics);

module.exports = router;
