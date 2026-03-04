const Joi = require('joi');

const registerPatientSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
  phone: Joi.string().pattern(/^[0-9]{10,15}$/).allow(''),
  dateOfBirth: Joi.date().max('now').allow(null),
  gender: Joi.string().valid('Male', 'Female', 'Other').allow(''),
  bloodGroup: Joi.string().valid('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-').allow(''),
  allergies: Joi.array().items(Joi.string()),
  existingConditions: Joi.array().items(Joi.string()),
  emergencyContact: Joi.object({
    name: Joi.string().allow(''),
    phone: Joi.string().allow(''),
    relation: Joi.string().allow('')
  }),
  address: Joi.object({
    street: Joi.string().allow(''),
    city: Joi.string().allow(''),
    state: Joi.string().allow(''),
    zip: Joi.string().allow('')
  })
});

const registerDoctorSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
  phone: Joi.string().pattern(/^[0-9]{10,15}$/).allow(''),
  specialization: Joi.string().required(),
  qualification: Joi.string().required(),
  experience: Joi.number().min(0).max(60).required(),
  consultationFee: Joi.number().min(0).required(),
  bio: Joi.string().max(500).allow('')
});

const registerLabTechSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
  phone: Joi.string().pattern(/^[0-9]{10,15}$/).allow(''),
  specialization: Joi.string().allow(''),
  certification: Joi.string().allow('')
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const appointmentSchema = Joi.object({
  doctorId: Joi.string().required(),
  date: Joi.date().required(),
  timeSlot: Joi.object({
    start: Joi.string().required(),
    end: Joi.string().required()
  }).required(),
  type: Joi.string().valid('online', 'offline').required(),
  reason: Joi.string().max(500).allow('')
});

const prescriptionSchema = Joi.object({
  appointmentId: Joi.string().required(),
  diagnosis: Joi.string().required(),
  medicines: Joi.array().items(Joi.object({
    medicine: Joi.string().required(),
    dosage: Joi.string().required(),
    frequency: Joi.string().required(),
    duration: Joi.string().required(),
    instructions: Joi.string().allow('')
  })).min(1).required(),
  additionalNotes: Joi.string().allow(''),
  followUpDate: Joi.date().allow(null)
});

const labReportSchema = Joi.object({
  patientId: Joi.string().required(),
  testName: Joi.string().required(),
  testCategory: Joi.string().allow(''),
  priority: Joi.string().valid('normal', 'urgent', 'critical'),
  appointmentId: Joi.string().allow('')
});

const labResultSchema = Joi.object({
  results: Joi.array().items(Joi.object({
    parameter: Joi.string().required(),
    value: Joi.string().required(),
    normalRange: Joi.string().allow(''),
    unit: Joi.string().allow(''),
    isAbnormal: Joi.boolean()
  })).required(),
  remarks: Joi.string().allow('')
});

const medicineSchema = Joi.object({
  name: Joi.string().required(),
  genericName: Joi.string().allow(''),
  category: Joi.string().allow(''),
  manufacturer: Joi.string().allow(''),
  price: Joi.number().min(0).required(),
  stock: Joi.number().min(0).required(),
  lowStockThreshold: Joi.number().min(0),
  unit: Joi.string().allow(''),
  requiresPrescription: Joi.boolean(),
  description: Joi.string().allow('')
});

const bedSchema = Joi.object({
  bedNumber: Joi.string().required(),
  ward: Joi.string().valid('ICU', 'General', 'Emergency', 'Pediatric', 'Maternity').required(),
  status: Joi.string().valid('available', 'occupied', 'maintenance'),
  notes: Joi.string().allow('')
});

const messageSchema = Joi.object({
  receiverId: Joi.string().required(),
  content: Joi.string().min(1).required(),
  messageType: Joi.string().valid('text', 'image', 'file')
});

module.exports = {
  registerPatientSchema,
  registerDoctorSchema,
  registerLabTechSchema,
  loginSchema,
  appointmentSchema,
  prescriptionSchema,
  labReportSchema,
  labResultSchema,
  medicineSchema,
  bedSchema,
  messageSchema
};
