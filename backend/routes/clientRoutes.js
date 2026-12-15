const { Router } = require('express');
const Client = require('../models/Client');
const { createResourceController } = require('../controllers/resourceController');

const router = Router();
const clients = createResourceController(Client);

const editableFields = ['name', 'email', 'phone', 'company', 'workspaceNotes', 'status'];

function pickClientFields(req, _res, next) {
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

async function updateClient(req, res) {
  const client = await Client.findById(req.params.id);
  if (!client) {
    return res.status(404).json({ error: 'Record not found.' });
  }

  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body
    : {};
  for (const field of editableFields) {
    if (Object.hasOwn(body, field)) {
      client[field] = body[field];
    }
  }

  await client.save();
  res.json(client);
}

router.route('/')
  .get(clients.list)
  .post(pickClientFields, clients.create);
router.route('/:id')
  .get(clients.get)
  .patch(pickClientFields, updateClient)
  .delete(clients.remove);

module.exports = router;
