const fs = require('fs');
const path = require('path');

const files = {
  // ==================== VIDEO COMPONENTS ====================
  'src/components/video/CallControls.jsx': `import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react'
import { Button } from 'antd'
import { motion } from 'framer-motion'

export function CallControls({
  isAudioMuted,
  isVideoMuted,
  onToggleAudio,
  onToggleVideo,
  onEndCall,
}) {
  return (
    <div className="flex items-center justify-center gap-4">
      <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
        <button
          onClick={onToggleAudio}
          className={\`flex items-center justify-center h-12 w-12 rounded-full transition-all \${
            isAudioMuted
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'glass-card text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700/60'
          }\`}
        >
          {isAudioMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>
      </motion.div>

      <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
        <button
          onClick={onToggleVideo}
          className={\`flex items-center justify-center h-12 w-12 rounded-full transition-all \${
            isVideoMuted
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'glass-card text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700/60'
          }\`}
        >
          {isVideoMuted ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
        </button>
      </motion.div>

      <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
        <button
          onClick={onEndCall}
          className="flex items-center justify-center h-12 w-12 rounded-full bg-red-500 text-white hover:bg-red-600 transition-all"
        >
          <PhoneOff className="h-5 w-5" />
        </button>
      </motion.div>
    </div>
  )
}
`,

  'src/components/video/IncomingCallDialog.jsx': `import { Phone, PhoneOff } from 'lucide-react'
import { Modal, Button } from 'antd'
import { PhoneOutlined } from '@ant-design/icons'
import { motion } from 'framer-motion'

export function IncomingCallDialog({
  callerName,
  appointmentId,
  onAccept,
  onReject,
  open,
}) {
  return (
    <Modal
      open={open}
      closable={false}
      footer={null}
      centered
      width={400}
    >
      <div className="flex flex-col items-center gap-4 py-4">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="rounded-full bg-green-100 dark:bg-green-900/30 p-4"
        >
          <Phone className="h-8 w-8 text-green-600 dark:text-green-400" />
        </motion.div>
        <div className="text-center space-y-1">
          <p className="text-lg font-semibold text-slate-800 dark:text-white">{callerName} is calling...</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Appointment: {appointmentId}
          </p>
        </div>
      </div>

      <div className="flex justify-center gap-4 pb-2">
        <Button
          danger
          size="large"
          icon={<PhoneOff className="h-4 w-4" />}
          onClick={onReject}
          className="rounded-full"
        >
          Reject
        </Button>
        <Button
          type="primary"
          size="large"
          icon={<Phone className="h-4 w-4" />}
          onClick={onAccept}
          style={{ backgroundColor: '#16a34a', borderColor: '#16a34a' }}
          className="rounded-full"
        >
          Accept
        </Button>
      </div>
    </Modal>
  )
}
`,

  'src/components/video/IncomingCallHandler.jsx': `import { useState, useEffect } from 'react'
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
        ? \`/doctor/video/\${call.appointmentId}\`
        : \`/patient/video/\${call.appointmentId}\`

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
`,

  'src/components/video/VideoCall.jsx': `import { useRef, useEffect } from 'react'
import { Video } from 'lucide-react'
import { CallControls } from '@/components/video/CallControls'
import { motion } from 'framer-motion'

export function VideoCall({
  localStream,
  remoteStream,
  callState,
  onEndCall,
  isAudioMuted,
  isVideoMuted,
  onToggleAudio,
  onToggleVideo,
}) {
  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream
    }
  }, [remoteStream])

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream
    }
  }, [localStream])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="glass-card rounded-2xl w-full"
    >
      <div className="p-4 space-y-4">
        {callState === 'calling' && (
          <div className="text-center text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">
            Calling...
          </div>
        )}
        {callState === 'incoming' && (
          <div className="text-center text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">
            Incoming call...
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Remote Video */}
          <div className="relative aspect-video bg-slate-900/80 rounded-xl overflow-hidden">
            {remoteStream ? (
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <Video className="h-12 w-12 mb-2" />
                <p className="text-sm">Waiting for connection...</p>
              </div>
            )}
            <span className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg">
              Remote
            </span>
          </div>

          {/* Local Video */}
          <div className="relative aspect-video bg-slate-900/80 rounded-xl overflow-hidden">
            {localStream ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <p className="text-sm">Camera off</p>
              </div>
            )}
            <span className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg">
              You
            </span>
          </div>
        </div>

        <CallControls
          isAudioMuted={isAudioMuted}
          isVideoMuted={isVideoMuted}
          onToggleAudio={onToggleAudio}
          onToggleVideo={onToggleVideo}
          onEndCall={onEndCall}
        />
      </div>
    </motion.div>
  )
}
`,

  // ==================== CHART COMPONENTS ====================
  'src/components/charts/BarChart.jsx': `import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { useTheme } from '@/hooks/useTheme'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

export function BarChart({ labels, datasets, title, height = 300, horizontal = false }) {
  const { isDark } = useTheme()

  const textColor = isDark ? '#94a3b8' : '#64748b'
  const gridColor = isDark ? 'rgba(148,163,184,0.1)' : 'rgba(0,0,0,0.05)'

  const data = {
    labels,
    datasets: datasets.map((ds) => ({
      borderWidth: 1,
      borderRadius: 6,
      ...ds,
    })),
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? 'y' : 'x',
    plugins: {
      legend: {
        position: 'top',
        labels: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif" } },
      },
      title: title
        ? { display: true, text: title, color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 14 } }
        : { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: gridColor },
        ticks: { color: textColor },
      },
      x: {
        grid: { display: false },
        ticks: { color: textColor },
      },
    },
  }

  return (
    <div style={{ height }}>
      <Bar data={data} options={options} />
    </div>
  )
}
`,

  'src/components/charts/DoughnutChart.jsx': `import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { useTheme } from '@/hooks/useTheme'

ChartJS.register(ArcElement, Tooltip, Legend)

const DEFAULT_COLORS = [
  '#3b82f6', '#ef4444', '#22c55e', '#f59e0b',
  '#8b5cf6', '#ec4899', '#06b6d4', '#f97316',
  '#14b8a6', '#6366f1',
]

export function DoughnutChart({ labels, data, backgroundColor, title, height = 300, cutout = '60%' }) {
  const { isDark } = useTheme()

  const textColor = isDark ? '#94a3b8' : '#64748b'
  const borderColor = isDark ? '#1e293b' : '#ffffff'

  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: backgroundColor || DEFAULT_COLORS.slice(0, labels?.length),
        borderWidth: 2,
        borderColor,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif" }, padding: 16 },
      },
      title: title
        ? { display: true, text: title, color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 14 } }
        : { display: false },
    },
  }

  return (
    <div style={{ height }}>
      <Doughnut data={chartData} options={options} />
    </div>
  )
}
`,

  'src/components/charts/LineChart.jsx': `import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { useTheme } from '@/hooks/useTheme'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

export function LineChart({ labels, datasets, title, height = 300 }) {
  const { isDark } = useTheme()

  const textColor = isDark ? '#94a3b8' : '#64748b'
  const gridColor = isDark ? 'rgba(148,163,184,0.1)' : 'rgba(0,0,0,0.05)'

  const data = {
    labels,
    datasets: datasets.map((ds) => ({
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6,
      borderWidth: 2,
      fill: false,
      ...ds,
    })),
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif" } },
      },
      title: title
        ? { display: true, text: title, color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 14 } }
        : { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: gridColor },
        ticks: { color: textColor },
      },
      x: {
        grid: { display: false },
        ticks: { color: textColor },
      },
    },
  }

  return (
    <div style={{ height }}>
      <Line data={data} options={options} />
    </div>
  )
}
`,

  'src/components/charts/PieChart.jsx': `import { Pie } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { useTheme } from '@/hooks/useTheme'

ChartJS.register(ArcElement, Tooltip, Legend)

const DEFAULT_COLORS = [
  '#3b82f6', '#ef4444', '#22c55e', '#f59e0b',
  '#8b5cf6', '#ec4899', '#06b6d4', '#f97316',
  '#14b8a6', '#6366f1',
]

export function PieChart({ labels, data, backgroundColor, title, height = 300 }) {
  const { isDark } = useTheme()

  const textColor = isDark ? '#94a3b8' : '#64748b'
  const borderColor = isDark ? '#1e293b' : '#ffffff'

  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: backgroundColor || DEFAULT_COLORS.slice(0, labels?.length),
        borderWidth: 2,
        borderColor,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif" }, padding: 16 },
      },
      title: title
        ? { display: true, text: title, color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 14 } }
        : { display: false },
    },
  }

  return (
    <div style={{ height }}>
      <Pie data={chartData} options={options} />
    </div>
  )
}
`,
};

let count = 0;
for (const [filePath, content] of Object.entries(files)) {
  const fullPath = path.join(__dirname, 'src', '..', filePath);
  const dir = path.dirname(fullPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  count++;
  console.log('Wrote:', filePath);
}
console.log('\nDone! Wrote', count, 'files.');
