import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FlaskConical, Search, User, Stethoscope, Clock,
  AlertTriangle, ArrowRight, RefreshCw,
} from 'lucide-react'
import { Button, Input, Select } from 'antd'
import { motion } from 'framer-motion'
import PageTransition from '@/components/common/PageTransition'
import { StatsCard } from '@/components/common/StatsCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { cardHover } from '@/config/motionVariants'
import { labReportService } from '@/services/labReportService'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const PRIORITY_CONFIG = {
  critical: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400', dot: 'bg-red-500' },
  urgent: { color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400', dot: 'bg-orange-500' },
  normal: { color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', dot: 'bg-green-500' },
}

const STATUS_FILTERS = [
  { value: 'all', label: 'All Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'sample_collected', label: 'Sample Collected' },
  { value: 'processing', label: 'Processing' },
  { value: 'completed', label: 'Completed' },
]

export default function TestQueuePage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [tests, setTests] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => { fetchQueue() }, [statusFilter])

  const fetchQueue = async () => {
    try {
      setLoading(true)
      const status = statusFilter === 'all' ? undefined : statusFilter
      const data = await labReportService.getQueue(status)
      setTests(data)
    } catch {
      toast.error('Failed to load test queue')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => { setRefreshing(true); fetchQueue() }

  const stats = useMemo(() => ({
    total: tests.length,
    pending: tests.filter((t) => t.status === 'pending').length,
    collected: tests.filter((t) => t.status === 'sample_collected').length,
    processing: tests.filter((t) => t.status === 'processing').length,
    critical: tests.filter((t) => t.priority === 'critical').length,
  }), [tests])

  const filteredTests = useMemo(() => {
    if (!searchQuery.trim()) return tests
    const q = searchQuery.toLowerCase()
    return tests.filter((t) =>
      t.testName?.toLowerCase().includes(q) ||
      t.testCategory?.toLowerCase().includes(q) ||
      t.patient?.userId?.name?.toLowerCase().includes(q) ||
      t.doctor?.userId?.name?.toLowerCase().includes(q)
    )
  }, [tests, searchQuery])

  if (loading && !refreshing) return <PageLoader />

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Test Queue</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and process lab test requests</p>
          </div>
          <Button icon={<RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} />} onClick={handleRefresh} disabled={refreshing}>
            Refresh
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Total Active" value={stats.total} icon={FlaskConical} />
          <StatsCard title="Pending" value={stats.pending} icon={Clock} className="border-l-4 border-l-yellow-500" />
          <StatsCard title="Processing" value={stats.processing} icon={FlaskConical} className="border-l-4 border-l-purple-500" />
          {stats.critical > 0 && (
            <StatsCard title="Critical" value={stats.critical} icon={AlertTriangle} className="border-l-4 border-l-red-500" />
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            prefix={<Search className="h-4 w-4 text-slate-400" />}
            placeholder="Search by test name, patient, or doctor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            allowClear
            className="flex-1"
          />
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            className="w-full sm:w-[200px]"
            options={STATUS_FILTERS}
          />
        </div>

        {filteredTests.length === 0 ? (
          <EmptyState
            icon={FlaskConical}
            title="No tests found"
            description={searchQuery ? 'No tests match your search criteria.' : 'There are no lab tests in the queue right now.'}
          />
        ) : (
          <AnimatedList className="space-y-3">
            {filteredTests.map((test) => {
              const cfg = PRIORITY_CONFIG[test.priority] || PRIORITY_CONFIG.normal
              return (
                <AnimatedListItem key={test._id}>
                  <motion.div
                    className={cn(
                      'glass-card p-4 cursor-pointer',
                      test.priority === 'critical' && 'border-l-4 border-l-red-500',
                      test.priority === 'urgent' && 'border-l-4 border-l-orange-500'
                    )}
                    variants={cardHover}
                    whileHover="hover"
                    onClick={() => navigate(`/lab/test/${test._id}`)}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-base text-slate-800 dark:text-white">{test.testName}</h3>
                          <StatusBadge status={test.status} />
                          <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium', cfg.color)}>
                            <span className={cn('h-1.5 w-1.5 rounded-full', cfg.dot)} />
                            {test.priority}
                          </span>
                        </div>
                        {test.testCategory && <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{test.testCategory}</p>}
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" />{test.patient?.userId?.name || 'Unknown Patient'}</span>
                          <span className="flex items-center gap-1.5"><Stethoscope className="h-3.5 w-3.5" />Dr. {test.doctor?.userId?.name || 'Unknown'}</span>
                          <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{test.createdAt ? new Date(test.createdAt).toLocaleString() : 'N/A'}</span>
                        </div>
                      </div>
                      <ArrowRight className="hidden sm:block h-5 w-5 text-slate-400" />
                    </div>
                  </motion.div>
                </AnimatedListItem>
              )
            })}
          </AnimatedList>
        )}
      </div>
    </PageTransition>
  )
}
