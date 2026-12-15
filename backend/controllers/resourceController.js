function createResourceController(Model) {
  return {
    list: async (_req, res) => {
      const records = await Model.find().sort({ createdAt: -1 });
      res.json(records);
    },

    get: async (req, res) => {
      const record = await Model.findById(req.params.id);
      if (!record) {
        return res.status(404).json({ error: 'Record not found.' });
      }
      res.json(record);
    },

    create: async (req, res) => {
      const record = await Model.create(req.body);
      res.status(201).json(record);
    },

    update: async (req, res) => {
      const record = await Model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!record) {
        return res.status(404).json({ error: 'Record not found.' });
      }
      res.json(record);
    },

    remove: async (req, res) => {
      const record = await Model.findByIdAndDelete(req.params.id);
      if (!record) {
        return res.status(404).json({ error: 'Record not found.' });
      }
      res.status(204).end();
    },
  };
}

module.exports = { createResourceController };
