import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Phone, PhoneOff, Video } from 'lucide-react'
import { Button } from 'antd'
import { useSocket } from '@/hooks/useSocket'
import { useAuth } from '@/hooks/useAuth'
import { motion, AnimatePresence } from 'framer-motion'

export function IncomingCallHandler() {
  const { socket } = useSocket()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [call, setCall] = useState(null)

  const isOnVideoPage = location.pathname.includes('/video/')

  useEffect(() => {
    if (!socket || isOnVideoPage) return

    const handleIncomingCall = ({ from, offer, appointmentId }) => {
      setCall({ from, offer, appointmentId })
    }

    const handleCallEnded = () => {
      setCall(null)
    }

    socket.on('incoming_call', handleIncomingCall)
    socket.on('call_ended', handleCallEnded)

    return () => {
      socket.off('incoming_call', handleIncomingCall)
      socket.off('call_ended', handleCallEnded)
    }
  }, [socket, isOnVideoPage])

  useEffect(() => {
    if (isOnVideoPage) {
      setCall(null)
    }
  }, [isOnVideoPage])

  const handleAccept = () => {
    if (!call) return
    sessionStorage.setItem('pendingCall', JSON.stringify(call))

    const role = user?.role
    const videoPath =
      role === 'doctor'
        ? `/doctor/video/${call.appointmentId}`
        : `/patient/video/${call.appointmentId}`

    setCall(null)
    navigate(videoPath)
  }

  const handleReject = () => {
    if (call) {
      socket?.emit('end_call', { to: call.from })
    }
    setCall(null)
  }

  if (!call || isOnVideoPage) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, x: 20 }}
        animate={{ opacity: 1, y: 0, x: 0 }}
        exit={{ opacity: 0, y: -20, x: 20 }}
        className="fixed top-4 right-4 z-50 w-80"
      >
        <div className="glass-card rounded-2xl p-4 shadow-xl border border-white/30 dark:border-slate-700/50">
          <div className="flex items-center gap-3 mb-3">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="rounded-full bg-green-100 dark:bg-green-900/30 p-2"
            >
              <Video className="h-5 w-5 text-green-600 dark:text-green-400" />
            </motion.div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-slate-800 dark:text-white">Incoming Video Call</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Appointment: {call.appointmentId?.slice(-8)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="small"
              danger
              className="flex-1"
              onClick={handleReject}
              icon={<PhoneOff className="h-3.5 w-3.5" />}
            >
              Decline
            </Button>
            <Button
              size="small"
              type="primary"
              className="flex-1"
              onClick={handleAccept}
              style={{ backgroundColor: '#16a34a', borderColor: '#16a34a' }}
              icon={<Phone className="h-3.5 w-3.5" />}
            >
              Accept
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
