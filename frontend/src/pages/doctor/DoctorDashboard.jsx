import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays, CheckCircle2, FlaskConical, Users, ArrowRight, Clock, Loader2,
  BedDouble, AlertTriangle,
} from 'lucide-react'
import { Button, Modal } from 'antd'
import { StatsCard } from '@/components/common/StatsCard'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageTransition } from '@/components/common/PageTransition'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { doctorService } from '@/services/doctorService'
import { appointmentService } from '@/services/appointmentService'
import { bedService } from '@/services/bedService'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'
import toast from 'react-hot-toast'

export default function DoctorDashboard() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [dashboard, setDashboard] = useState(null)
  const [actionLoading, setActionLoading] = useState(null)

  // Emergency bed allocation
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false)
  const [emergencyLoading, setEmergencyLoading] = useState(null)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      const data = await doctorService.getDashboard()
      setDashboard(data)
    } catch (error) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async (id) => {
    try {
      setActionLoading(id)
      await appointmentService.confirm(id)
      toast.success('Appointment confirmed')
      fetchDashboard()
    } catch (error) {
      toast.error('Failed to confirm appointment')
    } finally {
      setActionLoading(null)
    }
  }

  const handleComplete = async (id) => {
    try {
      setActionLoading(id)
      await appointmentService.complete(id)
      toast.success('Appointment marked as completed')
      fetchDashboard()
    } catch (error) {
      toast.error('Failed to complete appointment')
    } finally {
      setActionLoading(null)
    }
  }

  const handleEmergencyAllocate = async (patientId) => {
    try {
      setEmergencyLoading(patientId)
      const bed = await bedService.emergencyAllocate(patientId)
      toast.success(`Emergency bed ${bed.bedNumber} allocated in ${bed.ward} ward`)
      setEmergencyModalOpen(false)
    } catch (err) {
      toast.error(err?.response?.data?.message || 'No beds available for emergency allocation')
    } finally {
      setEmergencyLoading(null)
    }
  }

  if (loading) return <PageLoader />

  if (!dashboard) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Unable to load dashboard"
        description="Something went wrong while fetching your dashboard data."
        action={<Button onClick={fetchDashboard}>Try Again</Button>}
      />
    )
  }

  const {
    todayAppointments = [],
    todayCount = 0,
    completedThisWeek = 0,
    pendingLabReports = 0,
    totalPatients = 0,
  } = dashboard

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Doctor Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Your practice overview</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              danger
              icon={<BedDouble className="h-4 w-4" />}
              onClick={() => setEmergencyModalOpen(true)}
            >
              Emergency Bed
            </Button>
            <Button type="primary" onClick={() => navigate('/doctor/opd')}>
              <CalendarDays className="mr-2 h-4 w-4" />
              View Full Queue
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <AnimatedList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatedListItem>
            <StatsCard title="Today's Appointments" value={todayCount} icon={CalendarDays} description="scheduled for today" />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Completed This Week" value={completedThisWeek} icon={CheckCircle2} description="consultations done" />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Pending Lab Reports" value={pendingLabReports} icon={FlaskConical} description="awaiting results" />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Total Patients" value={totalPatients} icon={Users} description="patients treated" />
          </AnimatedListItem>
        </AnimatedList>

        {/* Today's Appointments */}
        <motion.div {...cardHover} className="glass-card rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-200/60 dark:border-white/[0.06] flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Today's Appointments</h3>
            <Button size="small" onClick={() => navigate('/doctor/opd')}>
              View All <ArrowRight className="ml-1 h-3.5 w-3.5 inline" />
            </Button>
          </div>
          <div className="p-6">
            {todayAppointments.length === 0 ? (
              <EmptyState icon={CalendarDays} title="No appointments today" description="You don't have any appointments scheduled for today." className="py-8" />
            ) : (
              <AnimatedList className="space-y-3">
                {todayAppointments.map((appointment) => (
                  <AnimatedListItem key={appointment._id}>
                    <div className="flex flex-col gap-3 glass rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 dark:bg-blue-500/15 text-sm font-bold text-blue-600 dark:text-blue-400">
                          {appointment.tokenNumber || '-'}
                        </div>
                        <div>
                          <p
                            className="font-semibold text-slate-900 dark:text-white cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            onClick={() => navigate(`/doctor/patient/${appointment.patient?._id}`)}
                          >
                            {appointment.patient?.userId?.name || 'Unknown Patient'}
                          </p>
                          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                            <Clock className="h-3 w-3" />
                            <span>
                              {appointment.timeSlot
                                ? `${appointment.timeSlot.start} - ${appointment.timeSlot.end}`
                                : 'No time slot'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <StatusBadge status={appointment.status} />

                        {appointment.status === 'pending' && (
                          <Button
                            size="small"
                            type="primary"
                            onClick={() => handleConfirm(appointment._id)}
                            loading={actionLoading === appointment._id}
                          >
                            Confirm
                          </Button>
                        )}

                        {appointment.status === 'confirmed' && (
                          <Button
                            size="small"
                            type="primary"
                            onClick={() => handleComplete(appointment._id)}
                            loading={actionLoading === appointment._id}
                          >
                            Complete
                          </Button>
                        )}

                        <Button
                          size="small"
                          onClick={() => navigate(`/doctor/patient/${appointment.patient?._id}`)}
                        >
                          History
                        </Button>
                      </div>
                    </div>
                  </AnimatedListItem>
                ))}
              </AnimatedList>
            )}
          </div>
        </motion.div>

        {/* Emergency Bed Allocation Modal */}
        <Modal
          open={emergencyModalOpen}
          onCancel={() => setEmergencyModalOpen(false)}
          title={null}
          footer={null}
          centered
          width={520}
          destroyOnClose
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-red-100 dark:bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Emergency Bed Allocation</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Auto-assigns the next available bed (ICU &gt; Emergency &gt; General)</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300">
              Select a patient to allocate an emergency bed. The system will automatically find the best available bed.
            </p>

            {todayAppointments.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-sm text-slate-500 dark:text-slate-400">No patients from today's appointments to allocate.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {todayAppointments.map((apt) => (
                  <div
                    key={apt._id}
                    className="glass rounded-xl p-3 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center">
                        <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-white">
                          {apt.patient?.userId?.name || 'Unknown Patient'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {apt.timeSlot ? `${apt.timeSlot.start} - ${apt.timeSlot.end}` : 'No time slot'}
                        </p>
                      </div>
                    </div>
                    <Button
                      danger
                      size="small"
                      loading={emergencyLoading === apt.patient?._id}
                      disabled={!!emergencyLoading}
                      onClick={() => handleEmergencyAllocate(apt.patient?._id)}
                    >
                      Allocate Bed
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button onClick={() => setEmergencyModalOpen(false)}>Close</Button>
            </div>
          </div>
        </Modal>
      </div>
    </PageTransition>
  )
}
