import api from '@/services/api'

export const prescriptionService = {
  create: async (prescriptionData) => {
    const { data } = await api.post('/prescriptions', prescriptionData)
    return data.data
  },

  getPatientPrescriptions: async (patientId, params = {}) => {
    const { data } = await api.get(`/prescriptions/patient/${patientId}`, { params })
    return data.data
  },

  get: async (id) => {
    const { data } = await api.get(`/prescriptions/${id}`)
    return data.data
  },

  update: async (id, updateData) => {
    const { data } = await api.put(`/prescriptions/${id}`, updateData)
    return data.data
  },
}
