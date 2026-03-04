const router = require('express').Router();
const {
  registerPatient,
  registerDoctor,
  registerLabTechnician,
  login,
  refreshToken,
  logout,
  getMe
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  registerPatientSchema,
  registerDoctorSchema,
  registerLabTechSchema,
  loginSchema
} = require('../middleware/validators');
const { uploadDocument } = require('../middleware/upload');

// Patient registration - validate body then register
router.post('/register/patient', validate(registerPatientSchema), registerPatient);

// Doctor registration - handle file uploads (up to 5 documents) then register
router.post('/register/doctor', uploadDocument.array('documents', 5), registerDoctor);

// Lab technician registration - handle file uploads (up to 5 documents) then register
router.post('/register/lab-tech', uploadDocument.array('documents', 5), registerLabTechnician);

// Login - validate body then authenticate
router.post('/login', validate(loginSchema), login);

// Refresh access token using refresh token from body
router.post('/refresh-token', refreshToken);

// Logout - requires authentication
router.post('/logout', authenticate, logout);

// Get current user profile - requires authentication
router.get('/me', authenticate, getMe);

module.exports = router;
