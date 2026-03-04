import api from '@/services/api'

export const labReportService = {
  getDashboard: async () => {
    const { data } = await api.get('/lab-reports/dashboard')
    return data.data
  },

  requestTest: async (testData) => {
    const { data } = await api.post('/lab-reports', testData)
    return data.data
  },

  getQueue: async (status) => {
    const params = status ? { status } : {}
    const { data } = await api.get('/lab-reports/queue', { params })
    return data.data
  },

  updateStatus: async (id, status) => {
    const { data } = await api.put(`/lab-reports/${id}/status`, { status })
    return data.data
  },

  enterResults: async (id, results, remarks) => {
    const { data } = await api.put(`/lab-reports/${id}/results`, { results, remarks })
    return data.data
  },

  uploadReport: async (id, file) => {
    const formData = new FormData()
    formData.append('report', file)
    const { data } = await api.put(`/lab-reports/${id}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data
  },

  getPatientReports: async (patientId, params = {}) => {
    const { data } = await api.get(`/lab-reports/patient/${patientId}`, { params })
    return data.data
  },

  getReport: async (id) => {
    const { data } = await api.get(`/lab-reports/${id}`)
    return data.data
  },
}
