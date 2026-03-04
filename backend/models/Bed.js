const mongoose = require('mongoose');

const bedSchema = new mongoose.Schema({
  bedNumber: { type: String, required: true, unique: true },
  ward: { type: String, enum: ['ICU', 'General', 'Emergency', 'Pediatric', 'Maternity'], required: true },
  status: { type: String, enum: ['available', 'occupied', 'maintenance'], default: 'available' },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  admissionDate: { type: Date },
  notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Bed', bedSchema);
