const fs = require('fs');
const path = require('path');

const files = {
  'src/pages/patient/PatientDashboard.jsx': `import { useState, useEffect } from 'react'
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
              Welcome back{patient?.userId?.name ? \`, \${patient.userId.name}\` : ''}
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
`,

  'src/pages/doctor/DoctorDashboard.jsx': `import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays, CheckCircle2, FlaskConical, Users, ArrowRight, Clock, Loader2,
} from 'lucide-react'
import { Button } from 'antd'
import { StatsCard } from '@/components/common/StatsCard'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageTransition } from '@/components/common/PageTransition'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { doctorService } from '@/services/doctorService'
import { appointmentService } from '@/services/appointmentService'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'
import toast from 'react-hot-toast'

export default function DoctorDashboard() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [dashboard, setDashboard] = useState(null)
  const [actionLoading, setActionLoading] = useState(null)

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
          <Button type="primary" onClick={() => navigate('/doctor/opd')}>
            <CalendarDays className="mr-2 h-4 w-4" />
            View Full Queue
          </Button>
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
                            onClick={() => navigate(\`/doctor/patient/\${appointment.patient?._id}\`)}
                          >
                            {appointment.patient?.userId?.name || 'Unknown Patient'}
                          </p>
                          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                            <Clock className="h-3 w-3" />
                            <span>
                              {appointment.timeSlot
                                ? \`\${appointment.timeSlot.start} - \${appointment.timeSlot.end}\`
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
                          onClick={() => navigate(\`/doctor/patient/\${appointment.patient?._id}\`)}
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
      </div>
    </PageTransition>
  )
}
`,

  'src/pages/lab/LabDashboard.jsx': `import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FlaskConical, Clock, AlertTriangle, ArrowRight, Package, User, Stethoscope, CheckCircle2, Activity,
} from 'lucide-react'
import { Button, Alert as AntAlert } from 'antd'
import { StatsCard } from '@/components/common/StatsCard'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageTransition } from '@/components/common/PageTransition'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { DoughnutChart } from '@/components/charts/DoughnutChart'
import { labReportService } from '@/services/labReportService'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const PRIORITY_CONFIG = {
  critical: { className: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20', dot: 'bg-red-500' },
  urgent: { className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20', dot: 'bg-amber-500' },
  normal: { className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20', dot: 'bg-emerald-500' },
}

export default function LabDashboard() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      const data = await labReportService.getDashboard()
      setDashboard(data)
    } catch {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <PageLoader />

  if (!dashboard) {
    return (
      <EmptyState
        icon={Activity}
        title="Unable to load dashboard"
        description="Something went wrong while fetching dashboard data."
        action={<Button onClick={fetchDashboard}>Try Again</Button>}
      />
    )
  }

  const { stats, recentTests = [] } = dashboard
  const chartHasData = stats.pending > 0 || stats.sampleCollected > 0 || stats.processing > 0

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Lab Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Lab operations overview</p>
          </div>
          <Button type="primary" onClick={() => navigate('/lab/queue')}>
            <FlaskConical className="mr-2 h-4 w-4" />
            View Test Queue
          </Button>
        </div>

        {/* Low Stock Alert */}
        {stats.lowStock > 0 && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <AntAlert
              type="error"
              showIcon
              icon={<AlertTriangle className="h-5 w-5" />}
              message={\`\${stats.lowStock} inventory item\${stats.lowStock !== 1 ? 's are' : ' is'} below low stock threshold\`}
              action={<Button size="small" onClick={() => navigate('/lab/inventory')}>View Inventory</Button>}
            />
          </motion.div>
        )}

        {/* Stats Cards */}
        <AnimatedList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatedListItem>
            <StatsCard title="Pending" value={stats.pending} icon={Clock} />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Sample Collected" value={stats.sampleCollected} icon={FlaskConical} />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Processing" value={stats.processing} icon={Activity} />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Completed Today" value={stats.completedToday} icon={CheckCircle2} />
          </AnimatedListItem>
        </AnimatedList>

        {/* Critical Priority Alert */}
        {stats.critical > 0 && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <AntAlert
              type="error"
              showIcon
              message={\`\${stats.critical} critical priority test\${stats.critical !== 1 ? 's require' : ' requires'} immediate attention\`}
              action={<Button size="small" onClick={() => navigate('/lab/queue')}>View Queue</Button>}
            />
          </motion.div>
        )}

        {/* Charts + Recent Tests */}
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div {...cardHover} className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-200/60 dark:border-white/[0.06]">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Test Queue by Status</h3>
            </div>
            <div className="p-6">
              {chartHasData ? (
                <DoughnutChart
                  labels={['Pending', 'Sample Collected', 'Processing']}
                  data={[stats.pending, stats.sampleCollected, stats.processing]}
                  backgroundColor={['#f59e0b', '#06b6d4', '#8b5cf6']}
                />
              ) : (
                <EmptyState icon={FlaskConical} title="No active tests" description="All tests have been completed." className="py-8" />
              )}
            </div>
          </motion.div>

          <motion.div {...cardHover} className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-200/60 dark:border-white/[0.06] flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Test Requests</h3>
              <Button size="small" onClick={() => navigate('/lab/queue')}>
                View All <ArrowRight className="ml-1 h-3.5 w-3.5 inline" />
              </Button>
            </div>
            <div className="p-6">
              {recentTests.length === 0 ? (
                <EmptyState icon={FlaskConical} title="No active tests" description="No pending lab tests in the queue." className="py-8" />
              ) : (
                <div className="space-y-3">
                  {recentTests.map((test) => {
                    const priorityCfg = PRIORITY_CONFIG[test.priority] || PRIORITY_CONFIG.normal
                    return (
                      <div
                        key={test._id}
                        className={cn(
                          'glass rounded-xl p-4 cursor-pointer hover:shadow-md transition-all',
                          test.priority === 'critical' && 'border-l-4 border-l-red-500',
                          test.priority === 'urgent' && 'border-l-4 border-l-amber-500'
                        )}
                        onClick={() => navigate(\`/lab/test/\${test._id}\`)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{test.testName}</h4>
                            <StatusBadge status={test.status} />
                            <span className={cn('inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-semibold', priorityCfg.className)}>
                              <span className={cn('h-1.5 w-1.5 rounded-full', priorityCfg.dot)} />
                              {test.priority}
                            </span>
                          </div>
                          <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                        </div>
                        <div className="flex flex-wrap gap-x-4 text-xs text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1"><User className="h-3 w-3" />{test.patient?.userId?.name || 'Unknown'}</span>
                          <span className="flex items-center gap-1"><Stethoscope className="h-3 w-3" />Dr. {test.doctor?.userId?.name || 'Unknown'}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 sm:grid-cols-2">
          <motion.div
            {...cardHover}
            className="glass-card rounded-2xl p-6 cursor-pointer flex items-center gap-4"
            onClick={() => navigate('/lab/queue')}
          >
            <div className="glass rounded-xl p-3 shrink-0">
              <FlaskConical className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">Test Queue</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Process and manage lab test requests</p>
            </div>
          </motion.div>
          <motion.div
            {...cardHover}
            className="glass-card rounded-2xl p-6 cursor-pointer flex items-center gap-4"
            onClick={() => navigate('/lab/inventory')}
          >
            <div className={cn('glass rounded-xl p-3 shrink-0')}>
              <Package className={cn('h-6 w-6', stats.lowStock > 0 ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400')} />
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                Lab Inventory{stats.lowStock > 0 ? \` (\${stats.lowStock} low)\` : ''}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Manage supplies and request restocks</p>
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  )
}
`,

  'src/pages/admin/AdminDashboard.jsx': `import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, UserCheck, CalendarDays, DollarSign, AlertTriangle, ShieldCheck } from 'lucide-react'
import { Button } from 'antd'
import { StatsCard } from '@/components/common/StatsCard'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { PageTransition } from '@/components/common/PageTransition'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { LineChart } from '@/components/charts/LineChart'
import { DoughnutChart } from '@/components/charts/DoughnutChart'
import { BarChart } from '@/components/charts/BarChart'
import { PieChart } from '@/components/charts/PieChart'
import { adminService } from '@/services/adminService'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'
import toast from 'react-hot-toast'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const STATUS_COLORS = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  completed: '#22c55e',
  cancelled: '#ef4444',
  'no-show': '#6b7280',
}

const BED_COLORS = {
  available: '#22c55e',
  occupied: '#ef4444',
  maintenance: '#f59e0b',
}

function capitalize(str) {
  if (!str) return ''
  return str.replace(/[-_]/g, ' ').replace(/\\b\\w/g, c => c.toUpperCase())
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState(null)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const data = await adminService.getAnalytics()
      setAnalytics(data)
    } catch {
      toast.error('Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <PageLoader />

  if (!analytics) {
    return (
      <EmptyState
        icon={Users}
        title="Failed to load analytics"
        description="Could not retrieve dashboard data."
        action={<Button onClick={fetchAnalytics}>Try Again</Button>}
      />
    )
  }

  const growthLabels = (analytics.patientGrowth || []).map(g => MONTHS[(g._id?.month || 1) - 1])
  const growthData = (analytics.patientGrowth || []).map(g => g.count)

  const appointmentLabels = (analytics.appointmentStats || []).map(s => capitalize(s._id))
  const appointmentData = (analytics.appointmentStats || []).map(s => s.count)
  const appointmentColors = (analytics.appointmentStats || []).map(s => STATUS_COLORS[s._id] || '#6b7280')

  const doctorNames = (analytics.doctorPerformance || []).map(d => d.doctorName || 'Unknown')
  const doctorCounts = (analytics.doctorPerformance || []).map(d => d.count)

  const bedLabels = (analytics.bedStats || []).map(b => capitalize(b._id))
  const bedData = (analytics.bedStats || []).map(b => b.count)
  const bedColors = (analytics.bedStats || []).map(b => BED_COLORS[b._id] || '#6b7280')

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Hospital analytics overview</p>
        </div>

        {/* Stats Cards */}
        <AnimatedList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatedListItem>
            <StatsCard title="Total Patients" value={analytics.totalPatients ?? 0} icon={Users} />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Total Doctors" value={analytics.totalDoctors ?? 0} icon={UserCheck} />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Today's Appointments" value={analytics.todayAppointments ?? 0} icon={CalendarDays} />
          </AnimatedListItem>
          <AnimatedListItem>
            <StatsCard title="Monthly Revenue" value={\`$\${(analytics.monthlyRevenue ?? 0).toLocaleString()}\`} icon={DollarSign} />
          </AnimatedListItem>
        </AnimatedList>

        {/* Charts Row 1 */}
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div {...cardHover} className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-200/60 dark:border-white/[0.06]">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Patient Growth (12 Months)</h3>
            </div>
            <div className="p-6">
              {growthData.length > 0 ? (
                <LineChart
                  labels={growthLabels}
                  datasets={[{
                    label: 'New Patients',
                    data: growthData,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59,130,246,0.1)',
                    fill: true,
                  }]}
                />
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">No patient growth data available</p>
              )}
            </div>
          </motion.div>

          <motion.div {...cardHover} className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-200/60 dark:border-white/[0.06]">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Appointment Status</h3>
            </div>
            <div className="p-6">
              {appointmentData.length > 0 ? (
                <DoughnutChart labels={appointmentLabels} data={appointmentData} backgroundColor={appointmentColors} />
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">No appointment data available</p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div {...cardHover} className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-200/60 dark:border-white/[0.06]">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Top Doctors (This Month)</h3>
            </div>
            <div className="p-6">
              {doctorNames.length > 0 ? (
                <BarChart horizontal labels={doctorNames} datasets={[{ label: 'Appointments', data: doctorCounts, backgroundColor: '#8b5cf6' }]} height={350} />
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">No doctor performance data available</p>
              )}
            </div>
          </motion.div>

          <motion.div {...cardHover} className="glass-card rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-200/60 dark:border-white/[0.06]">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Bed Status</h3>
            </div>
            <div className="p-6">
              {bedData.length > 0 ? (
                <PieChart labels={bedLabels} data={bedData} backgroundColor={bedColors} />
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">No bed data available</p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 sm:grid-cols-2">
          <motion.div
            {...cardHover}
            className="glass-card rounded-2xl p-6 cursor-pointer flex items-center gap-4"
            onClick={() => navigate('/admin/pharmacy')}
          >
            <div className="glass rounded-xl p-3 shrink-0">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">{analytics.lowStockMedicines ?? 0} Low Stock Medicines</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Click to view pharmacy</p>
            </div>
          </motion.div>

          <motion.div
            {...cardHover}
            className="glass-card rounded-2xl p-6 cursor-pointer flex items-center gap-4"
            onClick={() => navigate('/admin/verifications')}
          >
            <div className="glass rounded-xl p-3 shrink-0">
              <ShieldCheck className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">{analytics.pendingVerifications ?? 0} Pending Verifications</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Click to review applications</p>
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  )
}
`,
};

const base = path.join(__dirname);
for (const [relPath, content] of Object.entries(files)) {
  const filePath = path.join(base, relPath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Written:', filePath);
}

console.log('All 4 dashboard files written successfully!');
