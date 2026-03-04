const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const LabReport = require('../models/LabReport');

// Symptom-to-specialization mapping for AI symptom search
const SYMPTOM_MAP = {
  'back pain': ['Orthopedic', 'Neurology'],
  'headache': ['Neurology', 'General'],
  'chest pain': ['Cardiology'],
  'skin rash': ['Dermatology'],
  'fever': ['General', 'Pediatrics'],
  'breathing difficulty': ['Pulmonology', 'General'],
  'stomach pain': ['Gastroenterology', 'General'],
  'eye problem': ['Ophthalmology'],
  'toothache': ['Dental'],
  'joint pain': ['Orthopedic', 'Rheumatology'],
  'anxiety': ['Psychiatry'],
  'ear pain': ['ENT']
};

// Get patient dashboard data
const getPatientDashboard = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    // Fetch today's appointments
    const todaysAppointments = await Appointment.find({
      patient: patient._id,
      date: { $gte: startOfToday, $lte: endOfToday }
    })
      .populate({
        path: 'doctor',
        populate: { path: 'userId', select: 'name email avatar' }
      })
      .sort({ 'timeSlot.start': 1 });

    // Recent prescriptions (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentPrescriptions = await Prescription.find({
      patient: patient._id,
      createdAt: { $gte: thirtyDaysAgo }
    })
      .populate({
        path: 'doctor',
        populate: { path: 'userId', select: 'name email' }
      })
      .sort({ createdAt: -1 });

    // Recent lab reports (last 5)
    const recentLabReports = await LabReport.find({
      patient: patient._id
    })
      .populate({
        path: 'doctor',
        populate: { path: 'userId', select: 'name' }
      })
      .sort({ createdAt: -1 })
      .limit(5);

    // Upcoming confirmed appointments
    const upcomingAppointments = await Appointment.find({
      patient: patient._id,
      date: { $gte: startOfToday },
      status: 'confirmed'
    })
      .populate({
        path: 'doctor',
        populate: { path: 'userId', select: 'name email avatar' }
      })
      .sort({ date: 1, 'timeSlot.start': 1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        patient,
        todaysAppointments,
        recentPrescriptions,
        recentLabReports,
        upcomingAppointments
      }
    });
  } catch (error) {
    console.error('Get patient dashboard error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching dashboard.', error: error.message });
  }
};

// Get patient profile
const getProfile = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id }).populate('userId', 'name email phone avatar isActive createdAt');
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching profile.', error: error.message });
  }
};

// Update patient profile
const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      'dateOfBirth', 'gender', 'bloodGroup',
      'allergies', 'existingConditions',
      'emergencyContact', 'address'
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const patient = await Patient.findOneAndUpdate(
      { userId: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('userId', 'name email phone avatar');

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    // Also update User-level fields if provided (name, phone)
    const userUpdates = {};
    if (req.body.name) userUpdates.name = req.body.name;
    if (req.body.phone) userUpdates.phone = req.body.phone;

    if (Object.keys(userUpdates).length > 0) {
      const User = require('../models/User');
      await User.findByIdAndUpdate(req.user._id, { $set: userUpdates });
    }

    res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Server error updating profile.', error: error.message });
  }
};

// Get medical vault (combined prescriptions and lab reports, paginated)
const getMedicalVault = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Fetch all prescriptions for the patient
    const prescriptions = await Prescription.find({ patient: patient._id })
      .populate({
        path: 'doctor',
        populate: { path: 'userId', select: 'name' }
      })
      .populate('appointment', 'date type')
      .lean();

    // Fetch all lab reports for the patient
    const labReports = await LabReport.find({ patient: patient._id })
      .populate({
        path: 'doctor',
        populate: { path: 'userId', select: 'name' }
      })
      .populate({
        path: 'labTechnician',
        populate: { path: 'userId', select: 'name' }
      })
      .lean();

    // Tag each record with its type and normalize the date field for sorting
    const taggedPrescriptions = prescriptions.map(p => ({
      ...p,
      recordType: 'prescription',
      recordDate: p.createdAt
    }));

    const taggedLabReports = labReports.map(r => ({
      ...r,
      recordType: 'labReport',
      recordDate: r.createdAt
    }));

    // Combine, sort by date descending, then paginate
    const combined = [...taggedPrescriptions, ...taggedLabReports]
      .sort((a, b) => new Date(b.recordDate) - new Date(a.recordDate));

    const total = combined.length;
    const totalPages = Math.ceil(total / limit);
    const paginatedRecords = combined.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      data: {
        records: paginatedRecords,
        pagination: {
          total,
          page,
          limit,
          totalPages
        }
      }
    });
  } catch (error) {
    console.error('Get medical vault error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching medical vault.', error: error.message });
  }
};

// Search doctors with filtering and pagination
const searchDoctors = async (req, res) => {
  try {
    const {
      specialization,
      experience,
      consultationFee,
      name,
      page: pageParam,
      limit: limitParam
    } = req.query;

    const page = parseInt(pageParam) || 1;
    const limit = parseInt(limitParam) || 10;
    const skip = (page - 1) * limit;

    // Build the query: only approved doctors
    const query = { verificationStatus: 'approved' };

    if (specialization) {
      query.specialization = { $regex: specialization, $options: 'i' };
    }

    if (experience) {
      query.experience = { $gte: parseInt(experience) };
    }

    if (consultationFee) {
      query.consultationFee = { $lte: parseFloat(consultationFee) };
    }

    // Build the aggregation pipeline for name search
    let doctors;
    let total;

    if (name) {
      // Need to search by user name, so populate first then filter
      const allDoctors = await Doctor.find(query)
        .populate('userId', 'name email avatar phone')
        .lean();

      const nameRegex = new RegExp(name, 'i');
      const filtered = allDoctors.filter(doc =>
        doc.userId && nameRegex.test(doc.userId.name)
      );

      total = filtered.length;
      doctors = filtered.slice(skip, skip + limit);
    } else {
      total = await Doctor.countDocuments(query);
      doctors = await Doctor.find(query)
        .populate('userId', 'name email avatar phone')
        .skip(skip)
        .limit(limit)
        .sort({ experience: -1 });
    }

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      data: {
        doctors,
        pagination: {
          total,
          page,
          limit,
          totalPages
        }
      }
    });
  } catch (error) {
    console.error('Search doctors error:', error);
    res.status(500).json({ success: false, message: 'Server error searching doctors.', error: error.message });
  }
};

// AI-powered symptom search to recommend doctors by specialization
const aiSymptomSearch = async (req, res) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide an array of symptoms.' });
    }

    // Match symptoms against the SYMPTOM_MAP and collect unique specializations
    const matchedSpecializations = new Set();
    const matchedSymptoms = [];

    for (const symptom of symptoms) {
      const lowerSymptom = symptom.toLowerCase().trim();

      for (const [key, specializations] of Object.entries(SYMPTOM_MAP)) {
        if (lowerSymptom.includes(key) || key.includes(lowerSymptom)) {
          specializations.forEach(spec => matchedSpecializations.add(spec));
          matchedSymptoms.push({ symptom, matchedKey: key, specializations });
        }
      }
    }

    // If no specializations matched, default to General
    if (matchedSpecializations.size === 0) {
      matchedSpecializations.add('General');
    }

    const specArray = Array.from(matchedSpecializations);

    // Find approved doctors with the matched specializations
    const doctors = await Doctor.find({
      verificationStatus: 'approved',
      specialization: { $in: specArray.map(s => new RegExp(s, 'i')) },
      isAvailable: true
    })
      .populate('userId', 'name email avatar phone')
      .sort({ experience: -1 });

    res.status(200).json({
      success: true,
      data: {
        symptoms,
        matchedSymptoms,
        recommendedSpecializations: specArray,
        doctors
      }
    });
  } catch (error) {
    console.error('AI symptom search error:', error);
    res.status(500).json({ success: false, message: 'Server error during symptom search.', error: error.message });
  }
};

module.exports = {
  getPatientDashboard,
  getProfile,
  updateProfile,
  getMedicalVault,
  searchDoctors,
  aiSymptomSearch
};
