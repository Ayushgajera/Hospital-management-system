const mongoose = require('mongoose');

const labReportSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  labTechnician: { type: mongoose.Schema.Types.ObjectId, ref: 'LabTechnician' },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  testName: { type: String, required: true },
  testCategory: { type: String },
  status: { type: String, enum: ['pending', 'sample_collected', 'processing', 'completed'], default: 'pending' },
  priority: { type: String, enum: ['normal', 'urgent', 'critical'], default: 'normal' },
  results: [{
    parameter: { type: String },
    value: { type: String },
    normalRange: { type: String },
    unit: { type: String },
    isAbnormal: { type: Boolean, default: false }
  }],
  reportFile: { type: String },
  remarks: { type: String },
  completedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('LabReport', labReportSchema);
