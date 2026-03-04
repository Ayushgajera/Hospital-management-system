import { createContext, useState, useEffect, useCallback, useContext } from 'react'
import { AuthContext } from '@/contexts/AuthContext'
import { SocketContext } from '@/contexts/SocketContext'
import api from '@/services/api'

export const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { isAuthenticated } = useContext(AuthContext)
  const { socket } = useContext(SocketContext)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (isAuthenticated) {
      api.get('/notifications/unread-count')
        .then(({ data }) => setUnreadCount(data.data?.count ?? 0))
        .catch(() => {})
    } else {
      setNotifications([])
      setUnreadCount(0)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (!socket) return

    const handleNotification = (notification) => {
      setNotifications((prev) => [notification, ...prev])
      setUnreadCount((prev) => prev + 1)
    }

    socket.on('new_notification', handleNotification)

    return () => {
      socket.off('new_notification', handleNotification)
    }
  }, [socket])

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications')
      setNotifications(data.data?.notifications || [])
    } catch {
      // Silently fail
    }
  }, [])

  const markAsRead = useCallback(async (id) => {
    try {
      await api.put(`/notifications/${id}/read`)
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch {
      // Silently fail
    }
  }, [])

  const markAllRead = useCallback(async () => {
    try {
      await api.put('/notifications/read-all')
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      setUnreadCount(0)
    } catch {
      // Silently fail
    }
  }, [])

  const deleteNotification = useCallback(async (id) => {
    try {
      await api.delete(`/notifications/${id}`)
      setNotifications((prev) => {
        const notification = prev.find((n) => n._id === id)
        if (notification && !notification.isRead) {
          setUnreadCount((c) => Math.max(0, c - 1))
        }
        return prev.filter((n) => n._id !== id)
      })
    } catch {
      // Silently fail
    }
  }, [])

  const value = {
    notifications,
    unreadCount,
    fetchNotifications,
    markAsRead,
    markAllRead,
    deleteNotification,
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}
