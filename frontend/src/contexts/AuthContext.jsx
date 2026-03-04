import { createContext, useState, useEffect, useCallback } from 'react'
import api, { setAuthTokens, clearAuthTokens } from '@/services/api'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token')
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const { data } = await api.get('/auth/me')
        setUser(data.data.user)
        setIsAuthenticated(true)
      } catch {
        clearAuthTokens()
        setUser(null)
        setIsAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }

    initAuth()
  }, [])

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    setAuthTokens(data.data.accessToken, data.data.refreshToken)
    setUser(data.data.user)
    setIsAuthenticated(true)
    return data.data.user
  }, [])

  const register = useCallback(async (endpoint, formData) => {
    const config = formData instanceof FormData
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {}
    const { data } = await api.post(`/auth/register/${endpoint}`, formData, config)
    if (data.data?.accessToken) {
      setAuthTokens(data.data.accessToken, data.data.refreshToken)
      setUser(data.data.user)
      setIsAuthenticated(true)
    }
    return data
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // Ignore logout API errors
    }
    clearAuthTokens()
    setUser(null)
    setIsAuthenticated(false)
  }, [])

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
