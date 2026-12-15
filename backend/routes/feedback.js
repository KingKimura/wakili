
const express = require('express');
const Feedback = require('../models/Feedback');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Public: submit feedback
router.post('/', async (req, res) => {
  try {
    const { senderName, senderEmail, rating, message } = req.body;
    if (!senderName || !message) {
      return res.status(400).json({ message: 'senderName and message are required' });
    }

    const item = await Feedback.create({
      senderName,
      senderEmail: senderEmail || '',
      rating: rating ?? 5,
      message,
    });

    return res.status(201).json(item);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to submit feedback' });
  }
});

// Public: list approved/public testimonials
router.get('/public', async (req, res) => {
  try {
    const items = await Feedback.find({ isPublic: true }).sort({ createdAt: -1 });
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load public feedback' });
  }
});

// Admin: list all feedback
router.get('/', requireAuth, async (req, res) => {
  try {
    const items = await Feedback.find().sort({ createdAt: -1 });
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load feedback' });
  }
});

// Admin: toggle public visibility or update feedback
router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const updated = await Feedback.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: 'Feedback not found' });
    }
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update feedback' });
  }
});

// Admin: delete feedback
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const deleted = await Feedback.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Feedback not found' });
    }
    return res.json({ message: 'Feedback deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete feedback' });
  }
});

module.exports = router;