import api from '@/services/api'

export const inventoryService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/inventory', { params })
    return data.data
  },

  getLowStock: async () => {
    const { data } = await api.get('/inventory/low-stock')
    return data.data
  },

  create: async (itemData) => {
    const { data } = await api.post('/inventory', itemData)
    return data.data
  },

  update: async (id, itemData) => {
    const { data } = await api.put(`/inventory/${id}`, itemData)
    return data.data
  },

  delete: async (id) => {
    const { data } = await api.delete(`/inventory/${id}`)
    return data
  },

  requestRestock: async (id, { quantity, notes } = {}) => {
    const { data } = await api.post(`/inventory/${id}/request`, { quantity, notes })
    return data.data
  },

  approveRestock: async (id) => {
    const { data } = await api.put(`/inventory/${id}/approve`)
    return data.data
  },

  completeRestock: async (id, quantity) => {
    const { data } = await api.put(`/inventory/${id}/complete`, { quantity })
    return data.data
  },
}
