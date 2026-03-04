const router = require('express').Router();
const { getLabDashboard, requestLabTest, getLabQueue, updateSampleStatus, enterResults, uploadReportFile, getPatientReports, getReport } = require('../controllers/labReportController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadReport } = require('../middleware/upload');

router.post('/', authenticate, authorize('doctor'), requestLabTest);
router.get('/dashboard', authenticate, authorize('labTechnician'), getLabDashboard);
router.get('/queue', authenticate, authorize('labTechnician'), getLabQueue);
router.put('/:id/status', authenticate, authorize('labTechnician'), updateSampleStatus);
router.put('/:id/results', authenticate, authorize('labTechnician'), enterResults);
router.put('/:id/upload', authenticate, authorize('labTechnician'), uploadReport.single('report'), uploadReportFile);
router.get('/patient/:patientId', authenticate, getPatientReports);
router.get('/:id', authenticate, getReport);

module.exports = router;
