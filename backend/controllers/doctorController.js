const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const LabReport = require('../models/LabReport');

const getDoctorDashboard = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const todayAppointments = await Appointment.find({
      doctor: doctor._id,
      date: { $gte: today, $lte: endOfDay },
      status: { $in: ['pending', 'confirmed'] }
    }).populate({ path: 'patient', populate: { path: 'userId', select: 'name email phone' } }).sort({ tokenNumber: 1 });

    const startOfWeek = new Date(today);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    const completedThisWeek = await Appointment.countDocuments({
      doctor: doctor._id,
      date: { $gte: startOfWeek },
      status: 'completed'
    });

    const pendingLabReports = await LabReport.countDocuments({
      doctor: doctor._id,
      status: { $ne: 'completed' }
    });

    const totalPatients = await Appointment.distinct('patient', { doctor: doctor._id });

    res.json({
      success: true,
      data: {
        todayAppointments,
        todayCount: todayAppointments.length,
        completedThisWeek,
        pendingLabReports,
        totalPatients: totalPatients.length
      }
    });
  } catch (error) {
    console.error('Doctor dashboard error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id }).populate('userId', 'name email phone avatar');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    res.json({ success: true, data: doctor });
  } catch (error) {
    console.error('Get doctor profile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { bio, consultationFee, availableSlots, isAvailable, name, phone } = req.body;
    const doctor = await Doctor.findOneAndUpdate(
      { userId: req.user._id },
      { $set: { ...(bio !== undefined && { bio }), ...(consultationFee !== undefined && { consultationFee }), ...(availableSlots && { availableSlots }), ...(isAvailable !== undefined && { isAvailable }) } },
      { new: true }
    ).populate('userId', 'name email phone avatar');

    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    if (name || phone) {
      await User.findByIdAndUpdate(req.user._id, { ...(name && { name }), ...(phone && { phone }) });
    }

    res.json({ success: true, data: doctor });
  } catch (error) {
    console.error('Update doctor profile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getPatientHistory = async (req, res) => {
  try {
    const { patientId } = req.params;
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const patient = await Patient.findById(patientId).populate('userId', 'name email phone avatar bloodGroup');

    const appointments = await Appointment.find({ patient: patientId, doctor: doctor._id })
      .sort({ date: -1 }).limit(20);

    const prescriptions = await Prescription.find({ patient: patientId, doctor: doctor._id })
      .populate('medicines.medicine', 'name genericName').sort({ createdAt: -1 }).limit(10);

    const labReports = await LabReport.find({ patient: patientId, doctor: doctor._id })
      .sort({ createdAt: -1 }).limit(10);

    res.json({ success: true, data: { patient, appointments, prescriptions, labReports } });
  } catch (error) {
    console.error('Get patient history error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateAvailableSlots = async (req, res) => {
  try {
    const { availableSlots } = req.body;
    const doctor = await Doctor.findOneAndUpdate(
      { userId: req.user._id },
      { availableSlots },
      { new: true }
    );
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, data: doctor });
  } catch (error) {
    console.error('Update slots error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getDoctorDashboard, getProfile, updateProfile, getPatientHistory, updateAvailableSlots };
