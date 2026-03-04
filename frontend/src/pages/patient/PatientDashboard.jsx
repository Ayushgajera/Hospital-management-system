import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, Pill, FileText, Clock, Search } from 'lucide-react'
import { Button } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { StatsCard } from '@/components/common/StatsCard'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { PageTransition } from '@/components/common/PageTransition'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { AppointmentCard } from '@/components/patient/AppointmentCard'
import { PrescriptionCard } from '@/components/patient/PrescriptionCard'
import { LabReportCard } from '@/components/patient/LabReportCard'
import { patientService } from '@/services/patientService'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'
import toast from 'react-hot-toast'

export default function PatientDashboard() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      const data = await patientService.getDashboard()
      setDashboard(data)
    } catch (error) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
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
    patient,
    todaysAppointments = [],
    recentPrescriptions = [],
    recentLabReports = [],
    upcomingAppointments = [],
  } = dashboard

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Welcome back{patient?.userId?.name ? `, ${patient.userId.name}` : ''}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Here is an overview of your health activity
            </p>
          </div>
          <Button type="primary" icon={<SearchOutlined />} onClick={() => navigate('/patient/doctors')}>
            Find a Doctor
          </Button>
        </div>

        {/* Stats Cards */}
        <AnimatedList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatedListItem>
            <StatsCard title="Upcoming Appointments" value={upcomingAppointments.length} icon={CalendarDays} description="scheduled visits" />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Active Prescriptions" value={recentPrescriptions.length} icon={Pill} description="current medications" />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Lab Reports" value={recentLabReports.length} icon={FileText} description="recent reports" />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Today's Appointments" value={todaysAppointments.length} icon={Clock} description="visits today" />
          </AnimatedListItem>
        </AnimatedList>

        {/* Today's Appointments */}
        <motion.div {...cardHover} className="glass-card rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-200/60 dark:border-white/[0.06]">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Today's Appointments</h3>
          </div>
          <div className="p-6">
            {todaysAppointments.length === 0 ? (
              <EmptyState icon={CalendarDays} title="No appointments today" description="You don't have any appointments scheduled for today." className="py-8" />
            ) : (
              <div className="space-y-3">
                {todaysAppointments.map((appointment) => (
                  <AppointmentCard key={appointment._id} appointment={appointment} />
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Upcoming Appointments */}
        <motion.div {...cardHover} className="glass-card rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-200/60 dark:border-white/[0.06] flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Upcoming Appointments</h3>
            <Button size="small" onClick={() => navigate('/patient/appointments')}>View All</Button>
          </div>
          <div className="p-6">
            {upcomingAppointments.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No upcoming appointments"
                description="You don't have any upcoming appointments. Find a doctor to book one."
                className="py-8"
                action={<Button icon={<SearchOutlined />} onClick={() => navigate('/patient/doctors')}>Find a Doctor</Button>}
              />
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.slice(0, 5).map((appointment) => (
                  <AppointmentCard key={appointment._id} appointment={appointment} />
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Prescriptions & Lab Reports */}
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div {...cardHover} className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-200/60 dark:border-white/[0.06]">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Prescriptions</h3>
            </div>
            <div className="p-6">
              {recentPrescriptions.length === 0 ? (
                <EmptyState icon={Pill} title="No prescriptions" description="You don't have any recent prescriptions." className="py-8" />
              ) : (
                <div className="space-y-3">
                  {recentPrescriptions.slice(0, 3).map((prescription) => (
                    <PrescriptionCard key={prescription._id} prescription={prescription} />
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          <motion.div {...cardHover} className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-200/60 dark:border-white/[0.06]">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Lab Reports</h3>
            </div>
            <div className="p-6">
              {recentLabReports.length === 0 ? (
                <EmptyState icon={FileText} title="No lab reports" description="You don't have any recent lab reports." className="py-8" />
              ) : (
                <div className="space-y-3">
                  {recentLabReports.slice(0, 3).map((report) => (
                    <LabReportCard key={report._id} report={report} />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  )
}
