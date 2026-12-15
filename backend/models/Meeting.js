const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['requested', 'accepted', 'declined', 'completed'],
      required: true,
    },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const meetingSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, required: true, trim: true, lowercase: true },
    clientPhone: { type: String, trim: true },
    scheduledDate: { type: Date, required: true },
    notes: { type: String },
    status: {
      type: String,
      enum: ['requested', 'accepted', 'declined', 'completed'],
      default: 'requested',
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  { timestamps: true }
);

meetingSchema.pre('save', function trackStatusChange() {
  if (this.isNew || this.isModified('status')) {
    this.statusHistory.push({ status: this.status, changedAt: new Date() });
  }
});

module.exports = mongoose.model('Meeting', meetingSchema);
