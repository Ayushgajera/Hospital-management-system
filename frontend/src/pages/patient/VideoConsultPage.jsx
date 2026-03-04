import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Video, ArrowLeft, Phone, Calendar, Clock, User } from 'lucide-react'
import { Button } from 'antd'
import { PageLoader } from '@/components/common/PageLoader'
import { PageTransition } from '@/components/common/PageTransition'
import { VideoCall } from '@/components/video/VideoCall'
import { IncomingCallDialog } from '@/components/video/IncomingCallDialog'
import { useWebRTC } from '@/hooks/useWebRTC'
import { appointmentService } from '@/services/appointmentService'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function PatientVideoConsultPage() {
  const { appointmentId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [appointment, setAppointment] = useState(null)
  const { localStream, remoteStream, callState, incomingCall, isAudioMuted, isVideoMuted, startCall, acceptCall, rejectCall, endCall, toggleAudio, toggleVideo, setPendingIncomingCall } = useWebRTC()

  useEffect(() => { fetchAppointment() }, [appointmentId])

  useEffect(() => {
    try {
      const pending = sessionStorage.getItem('pendingCall')
      if (pending) { sessionStorage.removeItem('pendingCall'); const d = JSON.parse(pending); if (d.appointmentId === appointmentId) setPendingIncomingCall(d) }
    } catch {}
  }, [appointmentId, setPendingIncomingCall])

  const fetchAppointment = async () => {
    try {
      setLoading(true)
      const data = await appointmentService.getMyAppointments({ page: 1, limit: 100 })
      const apts = data.appointments || data || []
      setAppointment(apts.find(a => a._id === appointmentId) || null)
    } catch { toast.error('Failed to load appointment details') } finally { setLoading(false) }
  }

  const getDoctorUserId = () => appointment?.doctor?.userId?._id || appointment?.doctor?.userId
  const getDoctorName = () => appointment?.doctor?.userId?.name || 'Doctor'

  const handleStartCall = () => {
    if (!appointment) return
    const uid = getDoctorUserId()
    if (!uid) { toast.error('Unable to find doctor for this call'); return }
    startCall(uid, appointmentId)
  }

  if (loading) return <PageLoader />

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button shape="circle" icon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(-1)} />
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Video Consultation</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{appointment ? `Dr. ${getDoctorName()}` : `Appointment: ${appointmentId}`}</p>
          </div>
          {callState === 'connected' && <span className="ml-auto rounded-lg px-3 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">Connected</span>}
          {callState === 'calling' && <span className="ml-auto rounded-lg px-3 py-1 text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 animate-pulse">Calling...</span>}
        </div>

        <IncomingCallDialog callerName={incomingCall?.from || 'Doctor'} appointmentId={appointmentId} onAccept={acceptCall} onReject={rejectCall} open={callState === 'incoming'} />

        {callState === 'connected' || callState === 'calling' ? (
          <VideoCall localStream={localStream} remoteStream={remoteStream} callState={callState} onEndCall={() => { endCall(); toast.success('Call ended') }}
            isAudioMuted={isAudioMuted} isVideoMuted={isVideoMuted} onToggleAudio={toggleAudio} onToggleVideo={toggleVideo} />
        ) : (
          <div className="glass-card rounded-2xl p-8">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="glass rounded-2xl p-6"><Video className="h-12 w-12 text-blue-600 dark:text-blue-400" /></div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Ready for video consultation</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Start the call or wait for the doctor. Ensure camera and mic are enabled.</p>
              </div>
              <Button type="primary" size="large" onClick={handleStartCall} disabled={!appointment} icon={<Phone className="h-5 w-5" />}>Call Doctor</Button>
            </div>
          </div>
        )}

        {appointment && (
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Appointment Details</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-start gap-3"><User className="h-4 w-4 mt-0.5 text-slate-400" /><div><p className="text-sm text-slate-500 dark:text-slate-400">Doctor</p><p className="font-medium text-slate-900 dark:text-white">Dr. {getDoctorName()}</p>{appointment.doctor?.specialization && <p className="text-xs text-slate-400">{appointment.doctor.specialization}</p>}</div></div>
              <div className="flex items-start gap-3"><Calendar className="h-4 w-4 mt-0.5 text-slate-400" /><div><p className="text-sm text-slate-500 dark:text-slate-400">Date</p><p className="font-medium text-slate-900 dark:text-white">{appointment.date ? format(new Date(appointment.date), 'PPP') : 'N/A'}</p></div></div>
              <div className="flex items-start gap-3"><Clock className="h-4 w-4 mt-0.5 text-slate-400" /><div><p className="text-sm text-slate-500 dark:text-slate-400">Time Slot</p><p className="font-medium text-slate-900 dark:text-white">{appointment.timeSlot ? `${appointment.timeSlot.start} - ${appointment.timeSlot.end}` : 'N/A'}</p></div></div>
              <div><p className="text-sm text-slate-500 dark:text-slate-400">Reason</p><p className="font-medium text-slate-900 dark:text-white">{appointment.reason || 'N/A'}</p></div>
            </div>
          </div>
        )}

        {callState === 'idle' && (
          <div className="glass-card rounded-2xl p-6">
            <h4 className="font-semibold text-slate-900 dark:text-white mb-2">Before your consultation</h4>
            <ul className="text-sm text-slate-500 dark:text-slate-400 space-y-1">
              <li>- Ensure stable internet connection</li>
              <li>- Allow camera and microphone access</li>
              <li>- Find a quiet, well-lit area</li>
              <li>- Have relevant medical documents ready</li>
            </ul>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
