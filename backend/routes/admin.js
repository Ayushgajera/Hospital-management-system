const router = require('express').Router();
const { getDashboardAnalytics, getPendingVerifications, verifyApplication, getAllUsers, toggleUserStatus, activateEmergencyMode, deactivateEmergencyMode } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin'));

router.get('/analytics', getDashboardAnalytics);
router.get('/verifications', getPendingVerifications);
router.put('/verify/:userId', verifyApplication);
router.get('/users', getAllUsers);
router.put('/users/:userId/toggle', toggleUserStatus);
router.post('/emergency/activate', activateEmergencyMode);
router.post('/emergency/deactivate', deactivateEmergencyMode);

module.exports = router;
