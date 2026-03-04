import api from '@/services/api'

export const bedService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/beds', { params })
    return data.data
  },

  getGrid: async () => {
    const { data } = await api.get('/beds/grid')
    return data.data
  },

  getAvailable: async () => {
    const { data } = await api.get('/beds/available')
    return data.data
  },

  updateStatus: async (id, status) => {
    const { data } = await api.put(`/beds/${id}/status`, { status })
    return data.data
  },

  assign: async (id, patientId, doctorId, notes) => {
    const { data } = await api.put(`/beds/${id}/assign`, { patientId, doctorId, notes })
    return data.data
  },

  release: async (id) => {
    const { data } = await api.put(`/beds/${id}/release`)
    return data.data
  },

  create: async (bedData) => {
    const { data } = await api.post('/beds', bedData)
    return data.data
  },

  emergencyAllocate: async (patientId) => {
    const { data } = await api.post('/beds/emergency-allocate', { patientId })
    return data.data
  },
}
