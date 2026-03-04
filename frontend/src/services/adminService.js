import api from '@/services/api'

export const adminService = {
  getAnalytics: async () => {
    const { data } = await api.get('/admin/analytics')
    return data.data
  },

  getVerifications: async () => {
    const { data } = await api.get('/admin/verifications')
    return data.data
  },

  verifyUser: async (userId, action, reason) => {
    const { data } = await api.put(`/admin/verify/${userId}`, { action, reason })
    return data.data
  },

  getUsers: async (params = {}) => {
    const { data } = await api.get('/admin/users', { params })
    return data.data
  },

  toggleUserStatus: async (userId) => {
    const { data } = await api.put(`/admin/users/${userId}/toggle`)
    return data.data
  },

  activateEmergency: async () => {
    const { data } = await api.post('/admin/emergency/activate')
    return data.data
  },

  deactivateEmergency: async () => {
    const { data } = await api.post('/admin/emergency/deactivate')
    return data.data
  },
}
