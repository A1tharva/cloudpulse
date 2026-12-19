const mongoose = require('mongoose');
const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 4, maxlength: 100 },
  service: { type: String, required: true, trim: true, maxlength: 60 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status: { type: String, enum: ['open', 'investigating', 'resolved'], default: 'open' },
  owner: { type: String, trim: true, maxlength: 60, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { versionKey: false });
incidentSchema.pre('save', function updateTimestamp(next) { this.updatedAt = new Date(); next(); });
module.exports = mongoose.model('Incident', incidentSchema);
