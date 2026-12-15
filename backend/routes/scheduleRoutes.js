const { Router } = require('express');
const ScheduleItem = require('../models/ScheduleItem');
const { createResourceController } = require('../controllers/resourceController');

const router = Router();
const scheduleItems = createResourceController(ScheduleItem);
const allowedFields = new Set([
  'title',
  'type',
  'description',
  'date',
  'time',
  'priority',
  'participant',
  'status',
]);

function normalizeScheduleBody(req, _res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    req.body = {};
  }

  for (const field of Object.keys(req.body)) {
    if (!allowedFields.has(field)) {
      delete req.body[field];
    }
  }
  if (req.body.time === '') {
    req.body.time = null;
  }
  next();
}

router.route('/')
  .get(scheduleItems.list)
  .post(normalizeScheduleBody, scheduleItems.create);
router.route('/:id')
  .get(scheduleItems.get)
  .patch(normalizeScheduleBody, scheduleItems.update)
  .delete(scheduleItems.remove);

module.exports = router;
