const router = require('express').Router();
const { getAllBeds, getBedGrid, updateBedStatus, assignBed, releaseBed, addBed, getAvailableBeds, emergencyAllocate } = require('../controllers/bedController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, getAllBeds);
router.get('/grid', authenticate, authorize('admin'), getBedGrid);
router.get('/available', authenticate, getAvailableBeds);
router.put('/:id/status', authenticate, authorize('admin'), updateBedStatus);
router.put('/:id/assign', authenticate, authorize('admin', 'doctor'), assignBed);
router.put('/:id/release', authenticate, authorize('admin', 'doctor'), releaseBed);
router.post('/', authenticate, authorize('admin'), addBed);
router.post('/emergency-allocate', authenticate, authorize('doctor'), emergencyAllocate);

module.exports = router;
