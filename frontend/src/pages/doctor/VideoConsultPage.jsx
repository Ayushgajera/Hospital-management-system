import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Video, ArrowLeft, Phone } from 'lucide-react'
import { Button, Tag } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { PageLoader } from '@/components/common/PageLoader'
import { VideoCall } from '@/components/video/VideoCall'
import { IncomingCallDialog } from '@/components/video/IncomingCallDialog'
import { useWebRTC } from '@/hooks/useWebRTC'
import { appointmentService } from '@/services/appointmentService'
import toast from 'react-hot-toast'

export default function DoctorVideoConsultPage() {
  const { appointmentId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [appointment, setAppointment] = useState(null)

  const {
    localStream, remoteStream, callState, incomingCall,
    isAudioMuted, isVideoMuted, startCall, acceptCall,
    rejectCall, endCall, toggleAudio, toggleVideo, setPendingIncomingCall,
  } = useWebRTC()

  useEffect(() => { fetchAppointment() }, [appointmentId])

  useEffect(() => {
    try {
      const pending = sessionStorage.getItem('pendingCall')
      if (pending) {
        sessionStorage.removeItem('pendingCall')
        const callData = JSON.parse(pending)
        if (callData.appointmentId === appointmentId) {
          setPendingIncomingCall(callData)
        }
      }
    } catch { /* ignore */ }
  }, [appointmentId, setPendingIncomingCall])

  const fetchAppointment = async () => {
    try {
      setLoading(true)
      const data = await appointmentService.getDoctorAppointments({ page: 1, limit: 100 })
      const apts = data.appointments || data || []
      setAppointment(apts.find((a) => a._id === appointmentId) || null)
    } catch {
      toast.error('Failed to load appointment details')
    } finally {
      setLoading(false)
    }
  }

  const handleStartCall = () => {
    if (!appointment) return
    const patientUserId = appointment.patient?.userId?._id || appointment.patient?.userId
    if (!patientUserId) { toast.error('Unable to find patient for this call'); return }
    startCall(patientUserId, appointmentId)
  }

  const handleEndCall = () => {
    endCall()
    toast.success('Call ended')
  }

  if (loading) return <PageLoader />

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button icon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(-1)} />
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Video Consultation</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              {appointment ? `Patient: ${appointment.patient?.userId?.name || 'Unknown'}` : `Appointment: ${appointmentId}`}
            </p>
          </div>
          {callState === 'connected' && <Tag color="green" className="ml-auto">Connected</Tag>}
          {callState === 'calling' && <Tag className="ml-auto animate-pulse">Calling...</Tag>}
        </div>

        <IncomingCallDialog
          callerName={incomingCall?.from || 'Patient'}
          appointmentId={appointmentId}
          onAccept={acceptCall}
          onReject={rejectCall}
          open={callState === 'incoming'}
        />

        {callState === 'connected' || callState === 'calling' ? (
          <VideoCall
            localStream={localStream}
            remoteStream={remoteStream}
            callState={callState}
            onEndCall={handleEndCall}
            isAudioMuted={isAudioMuted}
            isVideoMuted={isVideoMuted}
            onToggleAudio={toggleAudio}
            onToggleVideo={toggleVideo}
          />
        ) : (
          <div className="glass-card p-8">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="rounded-full bg-blue-100 dark:bg-blue-900/30 p-6">
                <Video className="h-12 w-12 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Ready to start video consultation</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Click the button below to start a video call with the patient.
                </p>
              </div>
              <Button type="primary" size="large" onClick={handleStartCall} disabled={!appointment} icon={<Phone className="h-5 w-5" />}>
                Start Video Call
              </Button>
            </div>
          </div>
        )}

        {appointment && (
          <div className="glass-card p-6">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Appointment Details</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Patient</p>
                <p className="font-medium text-slate-800 dark:text-white">{appointment.patient?.userId?.name || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Time Slot</p>
                <p className="font-medium text-slate-800 dark:text-white">
                  {appointment.timeSlot ? `${appointment.timeSlot.start} - ${appointment.timeSlot.end}` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Reason</p>
                <p className="font-medium text-slate-800 dark:text-white">{appointment.reason || 'N/A'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
