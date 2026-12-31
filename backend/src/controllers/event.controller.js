const service = require('../services/event.service');
const { id } = require('../utils/validation');
exports.createEvent = async (req,res) => res.status(201).json({event: await service.createEvent(req.user, req.body || {})});
exports.listEvents = async (req,res) => res.json({events: await service.getEvents({...req.query, upcomingOnly: req.query.upcomingOnly === 'true'})});
exports.getEvent = async (req,res) => res.json({event: await service.getEvent(req.params.id, req.user)});
exports.approveEvent = async (req,res) => res.json({event: await service.approveEvent(req.params.id,req.user,req.body?.approve,req.body?.comment)});
exports.updateEvent = async (req,res) => res.json({event: await service.updateEvent(req.user,req.params.id,req.body || {})});
exports.deleteEvent = async (req,res) => res.json({event: await service.deleteEvent(req.user,req.params.id)});
exports.checkConflict = async (req,res) => {
  const {startTime,endTime}=service.times(req.body || {});
  res.json({conflict: !await service.isVenueAvailable(id(req.body.venueId),startTime,endTime)});
};
