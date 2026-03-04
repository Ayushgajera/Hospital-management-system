const mongoose = require('mongoose');

const labTechnicianSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  specialization: { type: String },
  certification: { type: String },
  documents: [{ type: String }],
  verificationStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('LabTechnician', labTechnicianSchema);
