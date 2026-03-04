const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const User = require('../models/User');
const { sendNotification } = require('../utils/notificationHelper');
const { updateQueuePosition } = require('../utils/queueHelper');

const bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, type, reason } = req.body;
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found' });

    const doctor = await Doctor.findById(doctorId).populate('userId');
    if (!doctor || doctor.verificationStatus !== 'approved') {
      return res.status(400).json({ success: false, message: 'Doctor not available' });
    }

    const appointmentDate = new Date(date);
    const startOfDay = new Date(appointmentDate); startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(appointmentDate); endOfDay.setHours(23, 59, 59, 999);

    const existing = await Appointment.findOne({
      doctor: doctorId,
      date: { $gte: startOfDay, $lte: endOfDay },
      'timeSlot.start': timeSlot.start,
      status: { $nin: ['cancelled'] }
    });
    if (existing) return res.status(409).json({ success: false, message: 'Time slot already booked' });

    const count = await Appointment.countDocuments({
      doctor: doctorId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $nin: ['cancelled'] }
    });

    const appointment = await Appointment.create({
      patient: patient._id, doctor: doctorId, date: appointmentDate, timeSlot, type, reason,
      tokenNumber: count + 1, queuePosition: count + 1, status: 'pending'
    });

    await sendNotification({
      recipient: doctor.userId._id, sender: req.user._id, type: 'appointment',
      title: 'New Appointment Request',
      message: `${req.user.name} has requested an appointment on ${appointmentDate.toDateString()}`,
      data: { appointmentId: appointment._id }
    });

    const populated = await Appointment.findById(appointment._id)
      .populate({ path: 'doctor', populate: { path: 'userId', select: 'name email phone' } })
      .populate({ path: 'patient', populate: { path: 'userId', select: 'name email phone' } });

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    console.error('Book appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getAvailableSlots = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;
    if (!date) return res.status(400).json({ success: false, message: 'Date is required' });

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const queryDate = new Date(date);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = days[queryDate.getDay()];
    const doctorSlots = doctor.availableSlots.filter(s => s.day === dayName);

    const startOfDay = new Date(queryDate); startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(queryDate); endOfDay.setHours(23, 59, 59, 999);

    const booked = await Appointment.find({
      doctor: doctorId, date: { $gte: startOfDay, $lte: endOfDay }, status: { $nin: ['cancelled'] }
    }).select('timeSlot');

    const bookedStarts = booked.map(a => a.timeSlot.start);
    const available = doctorSlots.filter(s => !bookedStarts.includes(s.startTime));

    res.json({ success: true, data: { date, dayName, slots: available, bookedSlots: bookedStarts } });
  } catch (error) {
    console.error('Get available slots error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const cancelAppointment = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const appointment = await Appointment.findById(req.params.id).populate({ path: 'doctor', populate: { path: 'userId' } });
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.patient.toString() !== patient._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });
    if (['completed', 'cancelled'].includes(appointment.status)) return res.status(400).json({ success: false, message: 'Cannot cancel this appointment' });

    appointment.status = 'cancelled';
    appointment.cancelReason = req.body.cancelReason || '';
    await appointment.save();

    await sendNotification({
      recipient: appointment.doctor.userId._id, sender: req.user._id, type: 'appointment',
      title: 'Appointment Cancelled', message: `${req.user.name} has cancelled their appointment`,
      data: { appointmentId: appointment._id }
    });
    await updateQueuePosition(appointment.doctor._id, appointment.date);

    res.json({ success: true, data: appointment });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getMyAppointments = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const { status, page = 1, limit = 10 } = req.query;
    const query = { patient: patient._id };
    if (status) query.status = status;

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate({ path: 'doctor', populate: { path: 'userId', select: 'name email phone avatar' } })
      .sort({ date: -1, 'timeSlot.start': -1 })
      .skip((page - 1) * limit).limit(parseInt(limit));

    res.json({ success: true, data: { appointments, total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Get my appointments error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDoctorAppointments = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });

    const { status, date, page = 1, limit = 20 } = req.query;
    const query = { doctor: doctor._id };
    if (status) query.status = status;
    if (date) {
      const d = new Date(date);
      const startOfDay = new Date(d); startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(d); endOfDay.setHours(23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate({ path: 'patient', populate: { path: 'userId', select: 'name email phone avatar' } })
      .sort({ tokenNumber: 1 })
      .skip((page - 1) * limit).limit(parseInt(limit));

    res.json({ success: true, data: { appointments, total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Get doctor appointments error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const confirmAppointment = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const appointment = await Appointment.findById(req.params.id).populate({ path: 'patient', populate: { path: 'userId' } });
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.doctor.toString() !== doctor._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });
    if (appointment.status !== 'pending') return res.status(400).json({ success: false, message: 'Can only confirm pending appointments' });

    appointment.status = 'confirmed';
    await appointment.save();

    await sendNotification({
      recipient: appointment.patient.userId._id, sender: req.user._id, type: 'appointment',
      title: 'Appointment Confirmed', message: `Your appointment with Dr. ${req.user.name} has been confirmed`,
      data: { appointmentId: appointment._id }
    });
    await updateQueuePosition(doctor._id, appointment.date);

    res.json({ success: true, data: appointment });
  } catch (error) {
    console.error('Confirm appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const completeAppointment = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const appointment = await Appointment.findById(req.params.id).populate({ path: 'patient', populate: { path: 'userId' } });
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.doctor.toString() !== doctor._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });
    if (appointment.status !== 'confirmed') return res.status(400).json({ success: false, message: 'Can only complete confirmed appointments' });

    appointment.status = 'completed';
    if (req.body.notes) appointment.notes = req.body.notes;
    await appointment.save();

    await sendNotification({
      recipient: appointment.patient.userId._id, sender: req.user._id, type: 'appointment',
      title: 'Appointment Completed', message: `Your appointment with Dr. ${req.user.name} has been completed`,
      data: { appointmentId: appointment._id }
    });
    await updateQueuePosition(doctor._id, appointment.date);

    res.json({ success: true, data: appointment });
  } catch (error) {
    console.error('Complete appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getQueueStatus = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;
    if (!date) return res.status(400).json({ success: false, message: 'Date is required' });

    const d = new Date(date);
    const startOfDay = new Date(d); startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(d); endOfDay.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      doctor: doctorId, date: { $gte: startOfDay, $lte: endOfDay }, status: { $in: ['confirmed', 'pending'] }
    }).populate({ path: 'patient', populate: { path: 'userId', select: 'name' } }).sort({ tokenNumber: 1 });

    const queue = appointments.map((apt, i) => ({
      appointmentId: apt._id, tokenNumber: apt.tokenNumber, position: i + 1,
      patientName: apt.patient?.userId?.name || 'Unknown', status: apt.status, timeSlot: apt.timeSlot
    }));

    res.json({ success: true, data: queue });
  } catch (error) {
    console.error('Get queue status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const createWalkIn = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const { patientName, patientPhone, patientEmail, reason } = req.body;
    let user = await User.findOne({ phone: patientPhone, role: 'patient' });
    let patient;

    if (user) {
      patient = await Patient.findOne({ userId: user._id });
    } else {
      user = await User.create({ name: patientName, email: patientEmail || `walkin_${Date.now()}@hospital.com`, password: 'walkin123', role: 'patient', phone: patientPhone });
      patient = await Patient.create({ userId: user._id });
    }

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today); endOfDay.setHours(23, 59, 59, 999);
    const count = await Appointment.countDocuments({ doctor: doctor._id, date: { $gte: today, $lte: endOfDay }, status: { $nin: ['cancelled'] } });

    const now = new Date();
    const startTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const endMin = now.getMinutes() >= 30 ? '00' : '30';
    const endHour = now.getMinutes() >= 30 ? now.getHours() + 1 : now.getHours();
    const endTime = `${String(endHour).padStart(2, '0')}:${endMin}`;

    const appointment = await Appointment.create({
      patient: patient._id, doctor: doctor._id, date: new Date(),
      timeSlot: { start: startTime, end: endTime }, type: 'offline', status: 'confirmed',
      tokenNumber: count + 1, queuePosition: count + 1, reason: reason || 'Walk-in'
    });

    const populated = await Appointment.findById(appointment._id)
      .populate({ path: 'patient', populate: { path: 'userId', select: 'name email phone' } })
      .populate({ path: 'doctor', populate: { path: 'userId', select: 'name email phone' } });

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    console.error('Create walk-in error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const scheduleFollowUp = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const originalAppointment = await Appointment.findById(req.params.id);
    if (!originalAppointment) return res.status(404).json({ success: false, message: 'Original appointment not found' });
    if (originalAppointment.doctor.toString() !== doctor._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });

    const { date, timeSlot, type } = req.body;
    const appointment = await Appointment.create({
      patient: originalAppointment.patient, doctor: doctor._id, date: new Date(date),
      timeSlot: timeSlot || { start: '09:00', end: '09:30' }, type: type || originalAppointment.type,
      status: 'confirmed', isFollowUp: true, previousAppointment: originalAppointment._id, reason: 'Follow-up'
    });

    const patientDoc = await Patient.findById(originalAppointment.patient).populate('userId');
    if (patientDoc) {
      await sendNotification({
        recipient: patientDoc.userId._id, sender: req.user._id, type: 'appointment',
        title: 'Follow-Up Scheduled', message: `Dr. ${req.user.name} has scheduled a follow-up appointment`,
        data: { appointmentId: appointment._id }
      });
    }

    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    console.error('Schedule follow-up error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate({ path: 'patient', populate: { path: 'userId', select: 'name email phone' } })
      .populate({ path: 'doctor', populate: { path: 'userId', select: 'name email phone' } });
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, data: appointment });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  bookAppointment, getAvailableSlots, cancelAppointment, getMyAppointments,
  getDoctorAppointments, confirmAppointment, completeAppointment, getQueueStatus,
  createWalkIn, scheduleFollowUp, getAppointmentById
};
