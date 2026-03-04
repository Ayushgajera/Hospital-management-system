import api from '@/services/api'

export const notificationService = {
  getNotifications: async (page = 1, limit = 20, filters = {}) => {
    const { data } = await api.get('/notifications', { params: { page, limit, ...filters } })
    return data.data
  },

  getUnreadCount: async () => {
    const { data } = await api.get('/notifications/unread-count')
    return data.data
  },

  markAsRead: async (id) => {
    const { data } = await api.put(`/notifications/${id}/read`)
    return data.data
  },

  markAllAsRead: async () => {
    const { data } = await api.put('/notifications/read-all')
    return data.data
  },

  deleteNotification: async (id) => {
    const { data } = await api.delete(`/notifications/${id}`)
    return data.data
  },
}
