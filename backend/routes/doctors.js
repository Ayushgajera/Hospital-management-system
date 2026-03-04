const router = require('express').Router();
const { getDoctorDashboard, getProfile, updateProfile, getPatientHistory, updateAvailableSlots } = require('../controllers/doctorController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('doctor'));

router.get('/dashboard', getDoctorDashboard);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/patient/:patientId/history', getPatientHistory);
router.put('/slots', updateAvailableSlots);

module.exports = router;
