import { useState, useEffect } from 'react'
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
  return str.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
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
            <StatsCard title="Monthly Revenue" value={`$${(analytics.monthlyRevenue ?? 0).toLocaleString()}`} icon={DollarSign} />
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
