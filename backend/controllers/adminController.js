const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const LabTechnician = require('../models/LabTechnician');
const Appointment = require('../models/Appointment');
const Bed = require('../models/Bed');
const Medicine = require('../models/Medicine');
const { sendNotification, broadcastToRole } = require('../utils/notificationHelper');

const getDashboardAnalytics = async (req, res) => {
  try {
    const totalPatients = await User.countDocuments({ role: 'patient', isActive: true });
    const totalDoctors = await User.countDocuments({ role: 'doctor', isActive: true });

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today); endOfDay.setHours(23, 59, 59, 999);
    const todayAppointments = await Appointment.countDocuments({ date: { $gte: today, $lte: endOfDay } });

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const completedThisMonth = await Appointment.find({ status: 'completed', date: { $gte: startOfMonth } }).populate('doctor');
    const monthlyRevenue = completedThisMonth.reduce((sum, apt) => {
      return sum + (apt.doctor?.consultationFee || 0);
    }, 0);

    // Patient growth - last 12 months
    const patientGrowth = await User.aggregate([
      { $match: { role: 'patient' } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    // Appointment stats this month
    const appointmentStats = await Appointment.aggregate([
      { $match: { date: { $gte: startOfMonth } } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Doctor performance
    const doctorPerformance = await Appointment.aggregate([
      { $match: { status: 'completed', date: { $gte: startOfMonth } } },
      { $group: { _id: '$doctor', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'doctors', localField: '_id', foreignField: '_id', as: 'doctor' } },
      { $unwind: '$doctor' },
      { $lookup: { from: 'users', localField: 'doctor.userId', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { doctorName: '$user.name', specialization: '$doctor.specialization', count: 1 } }
    ]);

    const lowStockMedicines = await Medicine.countDocuments({ $expr: { $lt: ['$stock', '$lowStockThreshold'] } });
    const pendingVerifications = await Doctor.countDocuments({ verificationStatus: 'pending' }) +
      await LabTechnician.countDocuments({ verificationStatus: 'pending' });

    const bedStats = await Bed.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        totalPatients, totalDoctors, todayAppointments, monthlyRevenue,
        patientGrowth: patientGrowth.reverse(), appointmentStats, doctorPerformance,
        lowStockMedicines, pendingVerifications, bedStats
      }
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getPendingVerifications = async (req, res) => {
  try {
    const pendingDoctors = await Doctor.find({ verificationStatus: 'pending' }).populate('userId', 'name email phone createdAt');
    const pendingLabTechs = await LabTechnician.find({ verificationStatus: 'pending' }).populate('userId', 'name email phone createdAt');
    res.json({ success: true, data: { doctors: pendingDoctors, labTechnicians: pendingLabTechs } });
  } catch (error) {
    console.error('Get verifications error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const verifyApplication = async (req, res) => {
  try {
    const { userId } = req.params;
    const { action, reason } = req.body;
    if (!['approve', 'reject'].includes(action)) return res.status(400).json({ success: false, message: 'Invalid action' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const status = action === 'approve' ? 'approved' : 'rejected';
    let profile;

    if (user.role === 'doctor') {
      profile = await Doctor.findOneAndUpdate({ userId }, { verificationStatus: status }, { new: true });
    } else if (user.role === 'labTechnician') {
      profile = await LabTechnician.findOneAndUpdate({ userId }, { verificationStatus: status }, { new: true });
    } else {
      return res.status(400).json({ success: false, message: 'User is not a doctor or lab technician' });
    }

    if (action === 'approve') {
      user.isActive = true;
      await user.save();
    }

    await sendNotification({
      recipient: userId, sender: req.user._id, type: 'verification',
      title: `Application ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: action === 'approve'
        ? 'Your application has been approved. You can now log in.'
        : `Your application has been rejected. ${reason || ''}`,
      data: { status }
    });

    res.json({ success: true, data: { user, profile } });
  } catch (error) {
    console.error('Verify application error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) query.name = { $regex: search, $options: 'i' };

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password -refreshToken')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(parseInt(limit));

    res.json({ success: true, data: { users, total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const activateEmergencyMode = async (req, res) => {
  try {
    const emergencyBeds = await Bed.updateMany(
      { ward: 'Emergency', status: 'maintenance' },
      { status: 'available', notes: 'Released for emergency' }
    );

    await broadcastToRole('doctor', {
      sender: req.user._id, type: 'emergency',
      title: 'EMERGENCY MODE ACTIVATED',
      message: 'Emergency mode has been activated. All emergency beds are now available. Report to stations immediately.',
      data: { emergency: true }
    });

    await broadcastToRole('labTechnician', {
      sender: req.user._id, type: 'emergency',
      title: 'EMERGENCY MODE ACTIVATED',
      message: 'Emergency mode has been activated. Prioritize all urgent tests.',
      data: { emergency: true }
    });

    res.json({
      success: true,
      data: { message: 'Emergency mode activated', bedsReleased: emergencyBeds.modifiedCount }
    });
  } catch (error) {
    console.error('Activate emergency error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const deactivateEmergencyMode = async (req, res) => {
  try {
    await broadcastToRole('doctor', {
      sender: req.user._id, type: 'general',
      title: 'Emergency Mode Deactivated',
      message: 'Emergency mode has been deactivated. Resume normal operations.',
      data: { emergency: false }
    });

    res.json({ success: true, data: { message: 'Emergency mode deactivated' } });
  } catch (error) {
    console.error('Deactivate emergency error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getDashboardAnalytics, getPendingVerifications, verifyApplication, getAllUsers, toggleUserStatus, activateEmergencyMode, deactivateEmergencyMode };
