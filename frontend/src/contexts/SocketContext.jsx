import { createContext, useState, useEffect, useContext } from 'react'
import { AuthContext } from '@/contexts/AuthContext'
import { connectSocket, disconnectSocket } from '@/services/socket'

export const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const { isAuthenticated } = useContext(AuthContext)
  const [socket, setSocket] = useState(null)

  useEffect(() => {
    if (isAuthenticated) {
      const token = localStorage.getItem('token')
      if (token) {
        const newSocket = connectSocket(token)
        setSocket(newSocket)

        return () => {
          disconnectSocket(newSocket)
        }
      }
    } else {
      if (socket) {
        disconnectSocket(socket)
        setSocket(null)
      }
    }
  }, [isAuthenticated])

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  )
}
