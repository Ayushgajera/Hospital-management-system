export const ROUTES = {
  LOGIN: '/login',
  REGISTER_PATIENT: '/register/patient',
  REGISTER_DOCTOR: '/register/doctor',
  REGISTER_LAB_TECH: '/register/lab-tech',
  PENDING_APPROVAL: '/pending-approval',

  PATIENT: {
    DASHBOARD: '/patient/dashboard',
    SEARCH_DOCTORS: '/patient/search-doctors',
    SYMPTOM_SEARCH: '/patient/symptom-search',
    BOOK_APPOINTMENT: '/patient/book/:doctorId',
    APPOINTMENTS: '/patient/appointments',
    MEDICAL_VAULT: '/patient/medical-vault',
    QUEUE: '/patient/queue/:doctorId',
    PROFILE: '/patient/profile',
    VIDEO: '/patient/video/:appointmentId',
  },

  DOCTOR: {
    DASHBOARD: '/doctor/dashboard',
    OPD: '/doctor/opd',
    PATIENT_HISTORY: '/doctor/patient/:patientId',
    PRESCRIBE: '/doctor/prescribe/:appointmentId',
    LAB_REQUEST: '/doctor/lab-request/:appointmentId',
    WALK_IN: '/doctor/walk-in',
    SLOTS: '/doctor/slots',
    PROFILE: '/doctor/profile',
    VIDEO: '/doctor/video/:appointmentId',
  },

  LAB: {
    DASHBOARD: '/lab/dashboard',
    QUEUE: '/lab/queue',
    TEST_DETAIL: '/lab/test/:testId',
    ENTER_RESULTS: '/lab/results/:testId',
    INVENTORY: '/lab/inventory',
  },

  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    VERIFICATIONS: '/admin/verifications',
    USERS: '/admin/users',
    BEDS: '/admin/beds',
    PHARMACY: '/admin/pharmacy',
    INVENTORY: '/admin/inventory',
    EMERGENCY: '/admin/emergency',
  },

  CHAT: '/chat',
  CONVERSATION: '/chat/:userId',
  NOTIFICATIONS: '/notifications',
}
