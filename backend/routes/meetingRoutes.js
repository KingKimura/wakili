const { Router } = require('express');
const Meeting = require('../models/Meeting');
const { createResourceController } = require('../controllers/resourceController');

const router = Router();
const meetings = createResourceController(Meeting);

const editableFields = [
  'clientName',
  'clientEmail',
  'clientPhone',
  'scheduledDate',
  'notes',
  'status',
];

function pickMeetingFields(req, _res, next) {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body
    : {};
  req.body = Object.fromEntries(
    editableFields
      .filter((field) => Object.hasOwn(body, field))
      .map((field) => [field, body[field]])
  );
  next();
}

async function updateMeeting(req, res) {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) {
    return res.status(404).json({ error: 'Record not found.' });
  }

  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body
    : {};
  for (const field of editableFields) {
    if (Object.hasOwn(body, field)) {
      meeting[field] = body[field];
    }
  }

  await meeting.save();
  res.json(meeting);
}

router.route('/')
  .get(meetings.list)
  .post(pickMeetingFields, meetings.create);
router.route('/:id')
  .get(meetings.get)
  .patch(pickMeetingFields, updateMeeting)
  .delete(meetings.remove);

module.exports = router;
