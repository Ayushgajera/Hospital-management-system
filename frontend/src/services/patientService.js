import api from '@/services/api'

export const patientService = {
  getDashboard: async () => {
    const { data } = await api.get('/patients/dashboard')
    return data.data
  },

  getProfile: async () => {
    const { data } = await api.get('/patients/profile')
    return data.data
  },

  updateProfile: async (profileData) => {
    const { data } = await api.put('/patients/profile', profileData)
    return data.data
  },

  getMedicalVault: async (page = 1, limit = 10) => {
    const { data } = await api.get('/patients/medical-vault', { params: { page, limit } })
    return data.data
  },

  searchDoctors: async (filters = {}) => {
    const { data } = await api.get('/patients/search-doctors', { params: filters })
    return data.data
  },

  symptomSearch: async (symptoms) => {
    const { data } = await api.post('/patients/symptom-search', { symptoms })
    return data.data
  },
}
