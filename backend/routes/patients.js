const router = require('express').Router();
const {
  getPatientDashboard,
  getProfile,
  updateProfile,
  getMedicalVault,
  searchDoctors,
  aiSymptomSearch
} = require('../controllers/patientController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes require authentication and patient role
router.use(authenticate, authorize('patient'));

// GET /api/patients/dashboard - Get patient dashboard data
router.get('/dashboard', getPatientDashboard);

// GET /api/patients/profile - Get patient profile
router.get('/profile', getProfile);

// PUT /api/patients/profile - Update patient profile
router.put('/profile', updateProfile);

// GET /api/patients/medical-vault - Get combined prescriptions and lab reports
router.get('/medical-vault', getMedicalVault);

// GET /api/patients/search-doctors - Search for doctors with filters
router.get('/search-doctors', searchDoctors);

// POST /api/patients/symptom-search - AI-powered symptom-based doctor search
router.post('/symptom-search', aiSymptomSearch);

module.exports = router;
