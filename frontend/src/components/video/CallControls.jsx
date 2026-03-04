import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react'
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
          className={`flex items-center justify-center h-12 w-12 rounded-full transition-all ${
            isAudioMuted
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'glass-card text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700/60'
          }`}
        >
          {isAudioMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>
      </motion.div>

      <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
        <button
          onClick={onToggleVideo}
          className={`flex items-center justify-center h-12 w-12 rounded-full transition-all ${
            isVideoMuted
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'glass-card text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700/60'
          }`}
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
