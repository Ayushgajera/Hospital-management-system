import api from '@/services/api'

export const doctorService = {
  getDashboard: async () => {
    const { data } = await api.get('/doctors/dashboard')
    return data.data
  },

  getProfile: async () => {
    const { data } = await api.get('/doctors/profile')
    return data.data
  },

  updateProfile: async (profileData) => {
    const { data } = await api.put('/doctors/profile', profileData)
    return data.data
  },

  getPatientHistory: async (patientId) => {
    const { data } = await api.get(`/doctors/patient/${patientId}/history`)
    return data.data
  },

  updateSlots: async (availableSlots) => {
    const { data } = await api.put('/doctors/slots', { availableSlots })
    return data.data
  },
}
