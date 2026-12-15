const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ['active', 'archived'], required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const clientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, default: '' },
    company: { type: String, trim: true },
    workspaceNotes: { type: String, trim: true, maxlength: 10000, default: '' },
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  { timestamps: true }
);

clientSchema.pre('save', function trackStatusChange() {
  if (this.isNew || this.isModified('status')) {
    this.statusHistory.push({ status: this.status, changedAt: new Date() });
  }
});

module.exports = mongoose.model('Client', clientSchema);
