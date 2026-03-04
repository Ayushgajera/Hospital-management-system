import { useState, useEffect } from 'react'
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
              message={`${stats.lowStock} inventory item${stats.lowStock !== 1 ? 's are' : ' is'} below low stock threshold`}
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
              message={`${stats.critical} critical priority test${stats.critical !== 1 ? 's require' : ' requires'} immediate attention`}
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
                        onClick={() => navigate(`/lab/test/${test._id}`)}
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
                Lab Inventory{stats.lowStock > 0 ? ` (${stats.lowStock} low)` : ''}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Manage supplies and request restocks</p>
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  )
}
