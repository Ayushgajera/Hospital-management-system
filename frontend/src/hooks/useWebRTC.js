import { useState, useEffect, useRef, useCallback } from 'react'
import { useSocket } from '@/hooks/useSocket'
import { useAuth } from '@/hooks/useAuth'

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
}

export function useWebRTC() {
  const { socket } = useSocket()
  const { user } = useAuth()
  const [localStream, setLocalStream] = useState(null)
  const [remoteStream, setRemoteStream] = useState(null)
  const [callState, setCallState] = useState('idle')
  const [incomingCall, setIncomingCall] = useState(null)
  const [isAudioMuted, setIsAudioMuted] = useState(false)
  const [isVideoMuted, setIsVideoMuted] = useState(false)
  const peerConnectionRef = useRef(null)
  const targetUserRef = useRef(null)

  const cleanup = useCallback(() => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close()
      peerConnectionRef.current = null
    }
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop())
    }
    setLocalStream(null)
    setRemoteStream(null)
    setCallState('idle')
    setIncomingCall(null)
    setIsAudioMuted(false)
    setIsVideoMuted(false)
    targetUserRef.current = null
  }, [localStream])

  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection(ICE_SERVERS)
    const remote = new MediaStream()
    setRemoteStream(remote)

    pc.ontrack = (event) => {
      event.streams[0].getTracks().forEach((track) => {
        remote.addTrack(track)
      })
    }

    pc.onicecandidate = (event) => {
      if (event.candidate && targetUserRef.current) {
        socket?.emit('ice_candidate', {
          to: targetUserRef.current,
          candidate: event.candidate,
        })
      }
    }

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        cleanup()
      }
    }

    peerConnectionRef.current = pc
    return pc
  }, [socket, cleanup])

  const getUserMedia = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    })
    setLocalStream(stream)
    return stream
  }, [])

  const startCall = useCallback(async (targetUserId, appointmentId) => {
    try {
      targetUserRef.current = targetUserId
      setCallState('calling')

      const stream = await getUserMedia()
      const pc = createPeerConnection()

      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream)
      })

      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)

      socket?.emit('call_user', {
        to: targetUserId,
        offer,
        appointmentId,
      })
    } catch {
      cleanup()
    }
  }, [socket, getUserMedia, createPeerConnection, cleanup])

  const acceptCall = useCallback(async () => {
    if (!incomingCall) return

    try {
      targetUserRef.current = incomingCall.from
      setCallState('connected')

      const stream = await getUserMedia()
      const pc = createPeerConnection()

      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream)
      })

      await pc.setRemoteDescription(new RTCSessionDescription(incomingCall.offer))
      const answer = await pc.createAnswer()
      await pc.setLocalDescription(answer)

      socket?.emit('call_accepted', {
        to: incomingCall.from,
        answer,
      })

      setIncomingCall(null)
    } catch {
      cleanup()
    }
  }, [incomingCall, socket, getUserMedia, createPeerConnection, cleanup])

  const rejectCall = useCallback(() => {
    if (incomingCall) {
      socket?.emit('end_call', { to: incomingCall.from })
    }
    setIncomingCall(null)
    setCallState('idle')
  }, [incomingCall, socket])

  const endCall = useCallback(() => {
    if (targetUserRef.current) {
      socket?.emit('end_call', { to: targetUserRef.current })
    }
    cleanup()
  }, [socket, cleanup])

  const toggleAudio = useCallback(() => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled
      })
      setIsAudioMuted((prev) => !prev)
    }
  }, [localStream])

  const toggleVideo = useCallback(() => {
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = !track.enabled
      })
      setIsVideoMuted((prev) => !prev)
    }
  }, [localStream])

  const setPendingIncomingCall = useCallback((callData) => {
    if (callData && callState === 'idle') {
      setIncomingCall(callData)
      setCallState('incoming')
    }
  }, [callState])

  useEffect(() => {
    if (!socket) return

    const handleIncomingCall = ({ from, offer, appointmentId }) => {
      setIncomingCall({ from, offer, appointmentId })
      setCallState('incoming')
    }

    const handleCallAccepted = async ({ answer }) => {
      if (peerConnectionRef.current) {
        await peerConnectionRef.current.setRemoteDescription(
          new RTCSessionDescription(answer)
        )
        setCallState('connected')
      }
    }

    const handleIceCandidate = async ({ candidate }) => {
      if (peerConnectionRef.current && candidate) {
        await peerConnectionRef.current.addIceCandidate(
          new RTCIceCandidate(candidate)
        )
      }
    }

    const handleCallEnded = () => {
      cleanup()
    }

    socket.on('incoming_call', handleIncomingCall)
    socket.on('call_accepted', handleCallAccepted)
    socket.on('ice_candidate', handleIceCandidate)
    socket.on('call_ended', handleCallEnded)

    return () => {
      socket.off('incoming_call', handleIncomingCall)
      socket.off('call_accepted', handleCallAccepted)
      socket.off('ice_candidate', handleIceCandidate)
      socket.off('call_ended', handleCallEnded)
    }
  }, [socket, cleanup])

  useEffect(() => {
    return () => {
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close()
      }
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  return {
    localStream,
    remoteStream,
    callState,
    incomingCall,
    isAudioMuted,
    isVideoMuted,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
    toggleAudio,
    toggleVideo,
    setPendingIncomingCall,
  }
}
