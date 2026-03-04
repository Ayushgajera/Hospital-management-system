import api from '@/services/api'

export const appointmentService = {
  getById: async (id) => {
    const { data } = await api.get(`/appointments/${id}`)
    return data.data
  },

  create: async (appointmentData) => {
    const { data } = await api.post('/appointments', appointmentData)
    return data.data
  },

  getMyAppointments: async (params = {}) => {
    const { data } = await api.get('/appointments/my', { params })
    return data.data
  },

  cancel: async (id, cancelReason) => {
    const { data } = await api.put(`/appointments/${id}/cancel`, { cancelReason })
    return data.data
  },

  getSlots: async (doctorId, date) => {
    const { data } = await api.get(`/appointments/slots/${doctorId}`, { params: { date } })
    return data.data
  },

  getQueue: async (doctorId, date) => {
    const { data } = await api.get(`/appointments/queue/${doctorId}`, { params: { date } })
    return data.data
  },

  getDoctorAppointments: async (params = {}) => {
    const { data } = await api.get('/appointments/doctor', { params })
    return data.data
  },

  confirm: async (id) => {
    const { data } = await api.put(`/appointments/${id}/confirm`)
    return data.data
  },

  complete: async (id, notes) => {
    const { data } = await api.put(`/appointments/${id}/complete`, { notes })
    return data.data
  },

  walkIn: async (walkInData) => {
    const { data } = await api.post('/appointments/walk-in', walkInData)
    return data.data
  },

  followUp: async (id, followUpData) => {
    const { data } = await api.post(`/appointments/${id}/follow-up`, followUpData)
    return data.data
  },
}
