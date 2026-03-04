const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Medicine = require('../models/Medicine');
const { sendNotification } = require('../utils/notificationHelper');

const createPrescription = async (req, res) => {
  try {
    const { appointmentId, diagnosis, medicines, additionalNotes, followUpDate } = req.body;
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.doctor.toString() !== doctor._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    for (const item of medicines) {
      const med = await Medicine.findById(item.medicine);
      if (!med) return res.status(404).json({ success: false, message: `Medicine not found: ${item.medicine}` });
      if (med.stock < 1) return res.status(400).json({ success: false, message: `${med.name} is out of stock` });
    }

    const prescription = await Prescription.create({
      appointment: appointmentId,
      doctor: doctor._id,
      patient: appointment.patient,
      diagnosis,
      medicines,
      additionalNotes,
      followUpDate
    });

    for (const item of medicines) {
      await Medicine.findByIdAndUpdate(item.medicine, { $inc: { stock: -1 } });
    }

    const patient = await Patient.findById(appointment.patient).populate('userId');
    if (patient) {
      await sendNotification({
        recipient: patient.userId._id,
        sender: req.user._id,
        type: 'prescription',
        title: 'New Prescription',
        message: `Dr. ${req.user.name} has written a prescription for you`,
        data: { prescriptionId: prescription._id }
      });
    }

    const populated = await Prescription.findById(prescription._id)
      .populate('medicines.medicine', 'name genericName unit price')
      .populate({ path: 'doctor', populate: { path: 'userId', select: 'name email' } })
      .populate({ path: 'patient', populate: { path: 'userId', select: 'name email' } });

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    console.error('Create prescription error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getPrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('medicines.medicine', 'name genericName unit price category')
      .populate({ path: 'doctor', populate: { path: 'userId', select: 'name email phone specialization' } })
      .populate({ path: 'patient', populate: { path: 'userId', select: 'name email phone' } })
      .populate('appointment');
    if (!prescription) return res.status(404).json({ success: false, message: 'Prescription not found' });
    res.json({ success: true, data: prescription });
  } catch (error) {
    console.error('Get prescription error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getPatientPrescriptions = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const total = await Prescription.countDocuments({ patient: patientId });
    const prescriptions = await Prescription.find({ patient: patientId })
      .populate('medicines.medicine', 'name genericName unit price')
      .populate({ path: 'doctor', populate: { path: 'userId', select: 'name email' } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ success: true, data: { prescriptions, total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Get patient prescriptions error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updatePrescription = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) return res.status(404).json({ success: false, message: 'Prescription not found' });
    if (prescription.doctor.toString() !== doctor._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { diagnosis, additionalNotes, followUpDate } = req.body;
    if (diagnosis) prescription.diagnosis = diagnosis;
    if (additionalNotes !== undefined) prescription.additionalNotes = additionalNotes;
    if (followUpDate !== undefined) prescription.followUpDate = followUpDate;
    await prescription.save();

    const patient = await Patient.findById(prescription.patient).populate('userId');
    if (patient) {
      await sendNotification({
        recipient: patient.userId._id,
        sender: req.user._id,
        type: 'prescription',
        title: 'Prescription Updated',
        message: `Dr. ${req.user.name} has updated your prescription`,
        data: { prescriptionId: prescription._id }
      });
    }

    res.json({ success: true, data: prescription });
  } catch (error) {
    console.error('Update prescription error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { createPrescription, getPrescription, getPatientPrescriptions, updatePrescription };
