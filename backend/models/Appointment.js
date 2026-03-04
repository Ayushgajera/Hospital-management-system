const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: {
    start: { type: String, required: true },
    end: { type: String, required: true }
  },
  type: { type: String, enum: ['online', 'offline'], required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled', 'no-show'], default: 'pending' },
  tokenNumber: { type: Number },
  queuePosition: { type: Number },
  reason: { type: String },
  cancelReason: { type: String },
  notes: { type: String },
  isFollowUp: { type: Boolean, default: false },
  previousAppointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  isEmergency: { type: Boolean, default: false }
}, { timestamps: true });

appointmentSchema.index({ doctor: 1, date: 1, 'timeSlot.start': 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
