const router = require('express').Router();
const { createPrescription, getPrescription, getPatientPrescriptions, updatePrescription } = require('../controllers/prescriptionController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { prescriptionSchema } = require('../middleware/validators');

router.post('/', authenticate, authorize('doctor'), validate(prescriptionSchema), createPrescription);
router.get('/patient/:patientId', authenticate, getPatientPrescriptions);
router.get('/:id', authenticate, getPrescription);
router.put('/:id', authenticate, authorize('doctor'), updatePrescription);

module.exports = router;
