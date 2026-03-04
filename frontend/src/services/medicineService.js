import api from '@/services/api'

export const medicineService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/medicines', { params })
    return data.data
  },

  search: async (query) => {
    const { data } = await api.get('/medicines/search', { params: { q: query } })
    return data.data
  },

  getLowStock: async () => {
    const { data } = await api.get('/medicines/low-stock')
    return data.data
  },

  get: async (id) => {
    const { data } = await api.get(`/medicines/${id}`)
    return data.data
  },

  create: async (medicineData) => {
    const { data } = await api.post('/medicines', medicineData)
    return data.data
  },

  update: async (id, medicineData) => {
    const { data } = await api.put(`/medicines/${id}`, medicineData)
    return data.data
  },

  remove: async (id) => {
    const { data } = await api.delete(`/medicines/${id}`)
    return data.data
  },

  restock: async (id, quantity) => {
    const { data } = await api.put(`/medicines/${id}/restock`, { quantity })
    return data.data
  },
}
