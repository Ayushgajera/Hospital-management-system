import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CalendarDays, Clock, Video, MapPin, Loader2 } from 'lucide-react'
import { Button, Input, Divider } from 'antd'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { PageTransition } from '@/components/common/PageTransition'
import { SlotPicker } from '@/components/patient/SlotPicker'
import { patientService } from '@/services/patientService'
import { appointmentService } from '@/services/appointmentService'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'
import toast from 'react-hot-toast'

export default function BookAppointmentPage() {
  const { doctorId } = useParams()
  const navigate = useNavigate()
  const [doctor, setDoctor] = useState(null)
  const [loadingDoctor, setLoadingDoctor] = useState(true)
  const [selectedDate, setSelectedDate] = useState('')
  const [slotsData, setSlotsData] = useState(null)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [appointmentType, setAppointmentType] = useState('offline')
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (doctorId) {
      (async () => {
        try {
          setLoadingDoctor(true)
          const data = await patientService.searchDoctors({ page: 1, limit: 100 })
          const found = data.doctors?.find(d => d._id === doctorId)
          if (found) setDoctor(found)
          else toast.error('Doctor not found')
        } catch { toast.error('Failed to load doctor information') } finally { setLoadingDoctor(false) }
      })()
    }
  }, [doctorId])

  useEffect(() => { setSelectedDate(new Date().toISOString().split('T')[0]) }, [])

  useEffect(() => {
    if (doctorId && selectedDate) {
      (async () => {
        try {
          setLoadingSlots(true); setSelectedSlot(null)
          const data = await appointmentService.getSlots(doctorId, selectedDate)
          setSlotsData(data)
        } catch { toast.error('Failed to load available slots'); setSlotsData(null) } finally { setLoadingSlots(false) }
      })()
    }
  }, [doctorId, selectedDate])

  const handleSubmit = async () => {
    if (!selectedSlot) { toast.error('Please select a time slot'); return }
    try {
      setSubmitting(true)
      await appointmentService.create({ doctorId, date: selectedDate, timeSlot: { start: selectedSlot.startTime, end: selectedSlot.endTime }, type: appointmentType, reason: reason.trim() || undefined })
      toast.success('Appointment booked successfully!')
      navigate('/patient/appointments')
    } catch (error) { toast.error(error.response?.data?.message || 'Failed to book appointment') } finally { setSubmitting(false) }
  }

  if (loadingDoctor) return <PageLoader />
  if (!doctor) return <EmptyState icon={CalendarDays} title="Doctor not found" description="The doctor you are looking for does not exist." action={<Button onClick={() => navigate('/patient/doctors')}>Browse Doctors</Button>} />

  const user = doctor.userId || {}
  const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'DR'

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Book Appointment</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Schedule your visit with the doctor</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Doctor Info */}
          <motion.div {...cardHover} className="glass-card rounded-2xl p-6 lg:col-span-1">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Doctor Information</h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-600/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 text-xl font-bold">{initials}</div>
              <div>
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white">Dr. {user.name}</h3>
                <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">{doctor.specialization}</p>
              </div>
            </div>
            <Divider className="my-3" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Experience</span><span className="font-medium text-slate-900 dark:text-white">{doctor.experience} years</span></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Consultation Fee</span><span className="font-medium text-slate-900 dark:text-white">Rs. {doctor.consultationFee}</span></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Availability</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${doctor.isAvailable ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>{doctor.isAvailable ? 'Available' : 'Unavailable'}</span>
              </div>
            </div>
          </motion.div>

          {/* Booking Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2"><CalendarDays className="h-4 w-4" />Select Date</h3>
              <input type="date" value={selectedDate} min={new Date().toISOString().split('T')[0]} onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
              {slotsData?.dayName && <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{slotsData.dayName}</p>}
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2"><Clock className="h-4 w-4" />Select Time Slot</h3>
              {loadingSlots ? (
                <div className="flex items-center justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /><span className="ml-2 text-sm text-slate-500">Loading slots...</span></div>
              ) : (
                <SlotPicker slots={slotsData?.slots || []} bookedSlots={slotsData?.bookedSlots || []} selectedSlot={selectedSlot} onSelect={setSelectedSlot} />
              )}
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Appointment Type</h3>
              <div className="flex gap-3">
                <Button type={appointmentType === 'offline' ? 'primary' : 'default'} className="flex-1" onClick={() => setAppointmentType('offline')} icon={<MapPin className="h-4 w-4" />}>In-Person</Button>
                <Button type={appointmentType === 'online' ? 'primary' : 'default'} className="flex-1" onClick={() => setAppointmentType('online')} icon={<Video className="h-4 w-4" />}>Online</Button>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Reason for Visit</h3>
              <Input.TextArea placeholder="Briefly describe your reason for visiting (optional)" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
            </div>

            <Button type="primary" size="large" block onClick={handleSubmit} disabled={!selectedSlot} loading={submitting} icon={<CalendarDays className="h-4 w-4" />}>
              Confirm Appointment
            </Button>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
