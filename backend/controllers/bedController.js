const Bed = require('../models/Bed');
const Patient = require('../models/Patient');
const { sendNotification, broadcastToRole } = require('../utils/notificationHelper');

const getAllBeds = async (req, res) => {
  try {
    const { ward, status } = req.query;
    const query = {};
    if (ward) query.ward = ward;
    if (status) query.status = status;

    const beds = await Bed.find(query)
      .populate({ path: 'patient', populate: { path: 'userId', select: 'name' } })
      .populate({ path: 'assignedDoctor', populate: { path: 'userId', select: 'name' } })
      .sort({ bedNumber: 1 });

    res.json({ success: true, data: beds });
  } catch (error) {
    console.error('Get beds error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getBedGrid = async (req, res) => {
  try {
    const beds = await Bed.find()
      .populate({ path: 'patient', populate: { path: 'userId', select: 'name' } })
      .populate({ path: 'assignedDoctor', populate: { path: 'userId', select: 'name' } })
      .sort({ bedNumber: 1 });

    const grid = {};
    beds.forEach(bed => {
      if (!grid[bed.ward]) grid[bed.ward] = { beds: [], available: 0, occupied: 0, maintenance: 0, total: 0 };
      grid[bed.ward].beds.push(bed);
      grid[bed.ward][bed.status]++;
      grid[bed.ward].total++;
    });

    res.json({ success: true, data: grid });
  } catch (error) {
    console.error('Get bed grid error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateBedStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const bed = await Bed.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!bed) return res.status(404).json({ success: false, message: 'Bed not found' });
    res.json({ success: true, data: bed });
  } catch (error) {
    console.error('Update bed status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const assignBed = async (req, res) => {
  try {
    const { patientId, doctorId } = req.body;
    const bed = await Bed.findById(req.params.id);
    if (!bed) return res.status(404).json({ success: false, message: 'Bed not found' });
    if (bed.status !== 'available') return res.status(400).json({ success: false, message: 'Bed is not available' });

    // Resolve Patient – accept either Patient._id or User._id
    let patient = await Patient.findById(patientId);
    if (!patient) {
      patient = await Patient.findOne({ userId: patientId });
    }
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    // Resolve Doctor – accept either Doctor._id or User._id (optional)
    let doctor = null;
    if (doctorId) {
      const Doctor = require('../models/Doctor');
      doctor = await Doctor.findById(doctorId);
      if (!doctor) {
        doctor = await Doctor.findOne({ userId: doctorId });
      }
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    bed.patient = patient._id;
    bed.assignedDoctor = doctor ? doctor._id : undefined;
    bed.admissionDate = new Date();
    bed.status = 'occupied';
    bed.notes = req.body.notes || '';
    await bed.save();

    const populatedPatient = await Patient.findById(patient._id).populate('userId');
    if (populatedPatient) {
      await sendNotification({
        recipient: populatedPatient.userId._id, sender: req.user._id, type: 'general',
        title: 'Bed Assigned', message: `You have been assigned to bed ${bed.bedNumber} in ${bed.ward} ward`,
        data: { bedId: bed._id }
      });
    }

    res.json({ success: true, data: bed });
  } catch (error) {
    console.error('Assign bed error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const releaseBed = async (req, res) => {
  try {
    const bed = await Bed.findById(req.params.id);
    if (!bed) return res.status(404).json({ success: false, message: 'Bed not found' });
    if (bed.status !== 'occupied') return res.status(400).json({ success: false, message: 'Bed is not occupied' });

    const patientId = bed.patient;
    bed.patient = undefined;
    bed.assignedDoctor = undefined;
    bed.admissionDate = undefined;
    bed.status = 'available';
    bed.notes = '';
    await bed.save();

    if (patientId) {
      const patient = await Patient.findById(patientId).populate('userId');
      if (patient) {
        await sendNotification({
          recipient: patient.userId._id, sender: req.user._id, type: 'general',
          title: 'Discharged', message: `You have been discharged from bed ${bed.bedNumber}`,
          data: { bedId: bed._id }
        });
      }
    }

    res.json({ success: true, data: bed });
  } catch (error) {
    console.error('Release bed error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const addBed = async (req, res) => {
  try {
    const bed = await Bed.create(req.body);
    res.status(201).json({ success: true, data: bed });
  } catch (error) {
    console.error('Add bed error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getAvailableBeds = async (req, res) => {
  try {
    const beds = await Bed.aggregate([
      { $match: { status: 'available' } },
      { $group: { _id: '$ward', count: { $sum: 1 }, beds: { $push: { _id: '$_id', bedNumber: '$bedNumber' } } } },
      { $sort: { _id: 1 } }
    ]);
    const totalAvailable = beds.reduce((sum, w) => sum + w.count, 0);
    res.json({ success: true, data: { totalAvailable, byWard: beds } });
  } catch (error) {
    console.error('Get available beds error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const emergencyAllocate = async (req, res) => {
  try {
    const { patientId } = req.body;
    const Doctor = require('../models/Doctor');
    const doctor = await Doctor.findOne({ userId: req.user._id });

    const wardPriority = ['ICU', 'Emergency', 'General'];
    let bed = null;

    for (const ward of wardPriority) {
      bed = await Bed.findOne({ ward, status: 'available' });
      if (bed) break;
    }

    if (!bed) return res.status(404).json({ success: false, message: 'No beds available for emergency allocation' });

    bed.patient = patientId;
    bed.assignedDoctor = doctor ? doctor._id : undefined;
    bed.admissionDate = new Date();
    bed.status = 'occupied';
    bed.notes = 'Emergency allocation';
    await bed.save();

    if (patientId) {
      const patient = await Patient.findById(patientId).populate('userId');
      if (patient) {
        await sendNotification({
          recipient: patient.userId._id, sender: req.user._id, type: 'emergency',
          title: 'Emergency Bed Assigned', message: `Emergency bed ${bed.bedNumber} assigned in ${bed.ward}`,
          data: { bedId: bed._id }
        });
      }
    }

    await broadcastToRole('admin', {
      sender: req.user._id, type: 'emergency',
      title: 'Emergency Bed Allocation', message: `Bed ${bed.bedNumber} allocated for emergency by Dr. ${req.user.name}`,
      data: { bedId: bed._id }
    });

    res.json({ success: true, data: bed });
  } catch (error) {
    console.error('Emergency allocate error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAllBeds, getBedGrid, updateBedStatus, assignBed, releaseBed, addBed, getAvailableBeds, emergencyAllocate };
