import { useState, useEffect, useCallback } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button, Tabs } from 'antd'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { PageTransition } from '@/components/common/PageTransition'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { AppointmentCard } from '@/components/patient/AppointmentCard'
import { QueueDisplay } from '@/components/patient/QueueDisplay'
import { appointmentService } from '@/services/appointmentService'
import toast from 'react-hot-toast'

const TAB_ITEMS = [
  { key: 'confirmed', label: 'Upcoming' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

export default function MyAppointmentsPage() {
  const [activeTab, setActiveTab] = useState('confirmed')
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [appointmentToCancel, setAppointmentToCancel] = useState(null)
  const [queueAppointment, setQueueAppointment] = useState(null)

  const fetchAppointments = useCallback(async (status, page = 1) => {
    try {
      setLoading(true)
      const data = await appointmentService.getMyAppointments({ status, page, limit: 10 })
      setAppointments(data.appointments || [])
      setPagination({ page: data.page || 1, pages: data.pages || 1, total: data.total || 0 })
    } catch { toast.error('Failed to load appointments') } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchAppointments(activeTab, 1) }, [activeTab, fetchAppointments])

  const handleConfirmCancel = async () => {
    if (!appointmentToCancel) return
    try {
      await appointmentService.cancel(appointmentToCancel._id)
      toast.success('Appointment cancelled successfully')
      setAppointmentToCancel(null)
      fetchAppointments(activeTab, pagination.page)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel appointment')
      throw error
    }
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Appointments</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">View and manage all your appointments</p>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={TAB_ITEMS.map(tab => ({
            key: tab.key,
            label: tab.label,
            children: loading ? <PageLoader /> : appointments.length === 0 ? (
              <EmptyState icon={CalendarDays} title={`No ${tab.label.toLowerCase()} appointments`} description={`You don't have any ${tab.label.toLowerCase()} appointments at the moment.`} />
            ) : (
              <div className="space-y-4 mt-4">
                <p className="text-sm text-slate-500 dark:text-slate-400">Showing {appointments.length} of {pagination.total} appointments</p>
                <AnimatedList className="space-y-3">
                  {appointments.map(appointment => (
                    <AnimatedListItem key={appointment._id}>
                      <AppointmentCard
                        appointment={appointment}
                        onCancel={tab.key === 'confirmed' || tab.key === 'pending' ? (a) => { setAppointmentToCancel(a); setCancelDialogOpen(true) } : undefined}
                        onViewQueue={tab.key === 'confirmed' || tab.key === 'pending' ? setQueueAppointment : undefined}
                      />
                    </AnimatedListItem>
                  ))}
                </AnimatedList>
                {pagination.pages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <Button disabled={pagination.page <= 1} onClick={() => fetchAppointments(activeTab, pagination.page - 1)}>Previous</Button>
                    <span className="text-sm text-slate-500 dark:text-slate-400">Page {pagination.page} of {pagination.pages}</span>
                    <Button disabled={pagination.page >= pagination.pages} onClick={() => fetchAppointments(activeTab, pagination.page + 1)}>Next</Button>
                  </div>
                )}
              </div>
            ),
          }))}
        />

        {queueAppointment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="w-full max-w-md glass-card rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Queue Status</h3>
                <Button size="small" onClick={() => setQueueAppointment(null)}>Close</Button>
              </div>
              <QueueDisplay doctorId={queueAppointment.doctor?._id} date={queueAppointment.date} />
            </div>
          </div>
        )}

        <ConfirmDialog
          open={cancelDialogOpen}
          onOpenChange={setCancelDialogOpen}
          title="Cancel Appointment"
          description={appointmentToCancel ? `Are you sure you want to cancel your appointment with Dr. ${appointmentToCancel.doctor?.userId?.name || appointmentToCancel.doctor?.name || 'Unknown'} on ${new Date(appointmentToCancel.date).toLocaleDateString()}?` : 'Cancel this appointment?'}
          confirmText="Cancel Appointment"
          cancelText="Keep Appointment"
          variant="destructive"
          onConfirm={handleConfirmCancel}
        />
      </div>
    </PageTransition>
  )
}
