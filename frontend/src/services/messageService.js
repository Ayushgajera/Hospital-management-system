import api from '@/services/api'

export const messageService = {
  sendMessage: async (receiverId, content, messageType = 'text') => {
    const { data } = await api.post('/messages', { receiverId, content, messageType })
    return data.data
  },

  getConversations: async () => {
    const { data } = await api.get('/messages/conversations')
    return data.data
  },

  getMessages: async (userId, page = 1, limit = 50) => {
    const { data } = await api.get(`/messages/${userId}`, { params: { page, limit } })
    return data.data
  },

  markAsSeen: async (messageId) => {
    const { data } = await api.put(`/messages/${messageId}/seen`)
    return data.data
  },

  markConversationAsSeen: async (userId) => {
    const { data } = await api.put(`/messages/conversation/${userId}/seen`)
    return data.data
  },

  getContacts: async (params = {}) => {
    const { data } = await api.get('/messages/contacts', { params })
    return data.data
  },

  getContactById: async (userId) => {
    const { data } = await api.get(`/messages/contacts/${userId}`)
    return data.data
  },
}
