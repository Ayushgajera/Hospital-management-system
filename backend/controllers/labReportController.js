const LabReport = require('../models/LabReport');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const LabTechnician = require('../models/LabTechnician');
const Inventory = require('../models/Inventory');
const { sendNotification, broadcastToRole } = require('../utils/notificationHelper');

const getLabDashboard = async (req, res) => {
  try {
    const todayStart = new Date(new Date().setHours(0, 0, 0, 0));

    const [
      pendingCount,
      sampleCollectedCount,
      processingCount,
      completedTodayCount,
      criticalCount,
      recentTests,
      lowStockCount,
    ] = await Promise.all([
      LabReport.countDocuments({ status: 'pending' }),
      LabReport.countDocuments({ status: 'sample_collected' }),
      LabReport.countDocuments({ status: 'processing' }),
      LabReport.countDocuments({
        status: 'completed',
        completedAt: { $gte: todayStart },
      }),
      LabReport.countDocuments({ priority: 'critical', status: { $ne: 'completed' } }),
      LabReport.find({ status: { $ne: 'completed' } })
        .populate({ path: 'patient', populate: { path: 'userId', select: 'name email' } })
        .populate({ path: 'doctor', populate: { path: 'userId', select: 'name' } })
        .sort({ priority: -1, createdAt: -1 })
        .limit(5),
      Inventory.countDocuments({ $expr: { $lt: ['$stock', '$lowStockThreshold'] } }),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          pending: pendingCount,
          sampleCollected: sampleCollectedCount,
          processing: processingCount,
          completedToday: completedTodayCount,
          critical: criticalCount,
          lowStock: lowStockCount,
        },
        recentTests,
      },
    });
  } catch (error) {
    console.error('Lab dashboard error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const requestLabTest = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const { patientId, testName, testCategory, priority, appointmentId } = req.body;

    let resolvedPatientId = patientId;
    if (!resolvedPatientId && appointmentId) {
      const appointment = await Appointment.findById(appointmentId);
      if (appointment) resolvedPatientId = appointment.patient;
    }

    if (!resolvedPatientId) return res.status(400).json({ success: false, message: 'Patient ID or valid Appointment ID is required' });

    const patient = await Patient.findById(resolvedPatientId).populate('userId');
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const report = await LabReport.create({
      patient: resolvedPatientId,
      doctor: doctor._id,
      testName,
      testCategory: testCategory || '',
      priority: priority || 'normal',
      appointment: appointmentId || undefined,
      status: 'pending'
    });

    await sendNotification({
      recipient: patient.userId._id,
      sender: req.user._id,
      type: 'lab_report',
      title: 'Lab Test Requested',
      message: `Dr. ${req.user.name} has requested a ${testName} test`,
      data: { labReportId: report._id }
    });

    await broadcastToRole('labTechnician', {
      sender: req.user._id,
      type: 'lab_report',
      title: 'New Lab Test Request',
      message: `${testName} test requested for ${patient.userId.name}`,
      data: { labReportId: report._id }
    });

    res.status(201).json({ success: true, data: report });
  } catch (error) {
    console.error('Request lab test error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getLabQueue = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) {
      query.status = status;
    } else {
      query.status = { $ne: 'completed' };
    }

    const reports = await LabReport.find(query)
      .populate({ path: 'patient', populate: { path: 'userId', select: 'name email phone' } })
      .populate({ path: 'doctor', populate: { path: 'userId', select: 'name email' } })
      .sort({ priority: -1, createdAt: 1 });

    const priorityOrder = { critical: 3, urgent: 2, normal: 1 };
    reports.sort((a, b) => (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0) || new Date(a.createdAt) - new Date(b.createdAt));

    res.json({ success: true, data: reports });
  } catch (error) {
    console.error('Get lab queue error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateSampleStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validTransitions = {
      pending: ['sample_collected'],
      sample_collected: ['processing'],
      processing: ['completed']
    };

    const report = await LabReport.findById(req.params.id).populate({ path: 'doctor', populate: { path: 'userId' } });
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    if (!validTransitions[report.status]?.includes(status)) {
      return res.status(400).json({ success: false, message: `Cannot transition from ${report.status} to ${status}` });
    }

    report.status = status;

    if (status === 'sample_collected') {
      const labTech = await LabTechnician.findOne({ userId: req.user._id });
      if (labTech) report.labTechnician = labTech._id;
    }

    await report.save();

    if (report.doctor?.userId) {
      await sendNotification({
        recipient: report.doctor.userId._id,
        sender: req.user._id,
        type: 'lab_report',
        title: 'Lab Test Status Updated',
        message: `${report.testName} status updated to ${status.replace('_', ' ')}`,
        data: { labReportId: report._id }
      });
    }

    res.json({ success: true, data: report });
  } catch (error) {
    console.error('Update sample status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const enterResults = async (req, res) => {
  try {
    const { results, remarks } = req.body;
    const report = await LabReport.findById(req.params.id)
      .populate({ path: 'patient', populate: { path: 'userId' } })
      .populate({ path: 'doctor', populate: { path: 'userId' } });
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    report.results = results;
    report.remarks = remarks || '';
    report.status = 'completed';
    report.completedAt = new Date();

    const labTech = await LabTechnician.findOne({ userId: req.user._id });
    if (labTech) report.labTechnician = labTech._id;

    await report.save();

    if (report.patient?.userId) {
      await sendNotification({
        recipient: report.patient.userId._id,
        sender: req.user._id,
        type: 'lab_report',
        title: 'Lab Report Ready',
        message: `Your ${report.testName} report is ready`,
        data: { labReportId: report._id }
      });
    }

    if (report.doctor?.userId) {
      await sendNotification({
        recipient: report.doctor.userId._id,
        sender: req.user._id,
        type: 'lab_report',
        title: 'Lab Report Completed',
        message: `${report.testName} results are available for ${report.patient?.userId?.name || 'patient'}`,
        data: { labReportId: report._id }
      });
    }

    res.json({ success: true, data: report });
  } catch (error) {
    console.error('Enter results error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const uploadReportFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const report = await LabReport.findByIdAndUpdate(
      req.params.id,
      { reportFile: req.file.path },
      { new: true }
    );
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    res.json({ success: true, data: report });
  } catch (error) {
    console.error('Upload report error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getPatientReports = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const total = await LabReport.countDocuments({ patient: patientId });
    const reports = await LabReport.find({ patient: patientId })
      .populate({ path: 'doctor', populate: { path: 'userId', select: 'name email' } })
      .populate({ path: 'labTechnician', populate: { path: 'userId', select: 'name' } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ success: true, data: { reports, total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Get patient reports error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getReport = async (req, res) => {
  try {
    const report = await LabReport.findById(req.params.id)
      .populate({ path: 'patient', populate: { path: 'userId', select: 'name email phone' } })
      .populate({ path: 'doctor', populate: { path: 'userId', select: 'name email phone specialization' } })
      .populate({ path: 'labTechnician', populate: { path: 'userId', select: 'name' } })
      .populate('appointment');
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    res.json({ success: true, data: report });
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getLabDashboard, requestLabTest, getLabQueue, updateSampleStatus, enterResults, uploadReportFile, getPatientReports, getReport };
