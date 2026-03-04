const router = require('express').Router();
const { bookAppointment, getAvailableSlots, cancelAppointment, getMyAppointments, getDoctorAppointments, confirmAppointment, completeAppointment, getQueueStatus, createWalkIn, scheduleFollowUp, getAppointmentById } = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { appointmentSchema } = require('../middleware/validators');

router.post('/', authenticate, authorize('patient'), validate(appointmentSchema), bookAppointment);
router.get('/my', authenticate, authorize('patient'), getMyAppointments);
router.put('/:id/cancel', authenticate, authorize('patient'), cancelAppointment);
router.get('/slots/:doctorId', authenticate, getAvailableSlots);
router.get('/queue/:doctorId', authenticate, getQueueStatus);
router.get('/doctor', authenticate, authorize('doctor'), getDoctorAppointments);
router.put('/:id/confirm', authenticate, authorize('doctor'), confirmAppointment);
router.put('/:id/complete', authenticate, authorize('doctor'), completeAppointment);
router.post('/walk-in', authenticate, authorize('doctor'), createWalkIn);
router.post('/:id/follow-up', authenticate, authorize('doctor'), scheduleFollowUp);
router.get('/:id', authenticate, getAppointmentById);

module.exports = router;
