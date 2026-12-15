const mongoose = require('mongoose');

const scheduleItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    type: { type: String, enum: ['task', 'meeting'], required: true },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    time: {
      type: String,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
      default: null,
    },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    participant: { type: String, trim: true, maxlength: 160, default: '' },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'scheduled'],
      default() {
        return this.type === 'meeting' ? 'scheduled' : 'pending';
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ScheduleItem', scheduleItemSchema);
