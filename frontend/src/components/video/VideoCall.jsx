import { useRef, useEffect } from 'react'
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
