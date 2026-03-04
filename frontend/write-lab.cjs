const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, 'src');

const files = {
  // ===================== PHASE 9: LAB PAGES =====================

  // 1. TestQueuePage.jsx
  'pages/lab/TestQueuePage.jsx': `import { useState, useEffect, useMemo } from 'react'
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
                    onClick={() => navigate(\`/lab/test/\${test._id}\`)}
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
`,

  // 2. TestDetailPage.jsx
  'pages/lab/TestDetailPage.jsx': `import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  FlaskConical, User, Stethoscope, Clock, Phone, Mail,
  ArrowLeft, FileText, CheckCircle2, ClipboardList,
} from 'lucide-react'
import { Button } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageLoader } from '@/components/common/PageLoader'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { labReportService } from '@/services/labReportService'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const PRIORITY_CONFIG = {
  critical: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400', dot: 'bg-red-500' },
  urgent: { color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400', dot: 'bg-orange-500' },
  normal: { color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', dot: 'bg-green-500' },
}

const STATUS_STEPS = [
  { key: 'pending', label: 'Pending', icon: Clock },
  { key: 'sample_collected', label: 'Sample Collected', icon: FlaskConical },
  { key: 'processing', label: 'Processing', icon: ClipboardList },
  { key: 'completed', label: 'Completed', icon: CheckCircle2 },
]

const NEXT_STATUS = { pending: 'sample_collected', sample_collected: 'processing' }
const NEXT_ACTION_LABEL = { pending: 'Collect Sample', sample_collected: 'Start Processing' }

export default function TestDetailPage() {
  const { testId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [report, setReport] = useState(null)
  const [statusLoading, setStatusLoading] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => { fetchReport() }, [testId])

  const fetchReport = async () => {
    try { setLoading(true); const data = await labReportService.getReport(testId); setReport(data) }
    catch { toast.error('Failed to load test details') }
    finally { setLoading(false) }
  }

  const handleAdvanceStatus = async () => {
    if (!report) return
    const nextStatus = NEXT_STATUS[report.status]
    if (!nextStatus) return
    try {
      setStatusLoading(true)
      const updated = await labReportService.updateStatus(testId, nextStatus)
      setReport(updated)
      toast.success(\`Status updated to \${nextStatus.replace('_', ' ')}\`)
      setConfirmOpen(false)
    } catch { toast.error('Failed to update status') }
    finally { setStatusLoading(false) }
  }

  if (loading) return <PageLoader />

  if (!report) {
    return (
      <div className="space-y-6">
        <Button type="text" onClick={() => navigate('/lab/queue')} icon={<ArrowLeft className="h-4 w-4" />}>Back to Queue</Button>
        <div className="text-center py-12"><p className="text-slate-500 dark:text-slate-400">Test report not found.</p></div>
      </div>
    )
  }

  const patientName = report.patient?.userId?.name || 'Unknown Patient'
  const patientEmail = report.patient?.userId?.email
  const patientPhone = report.patient?.userId?.phone
  const doctorName = report.doctor?.userId?.name || 'Unknown'
  const doctorEmail = report.doctor?.userId?.email
  const priorityCfg = PRIORITY_CONFIG[report.priority] || PRIORITY_CONFIG.normal
  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === report.status)
  const canAdvance = NEXT_STATUS[report.status] !== undefined
  const canEnterResults = report.status === 'processing'

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Button icon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate('/lab/queue')} />
            <div>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{report.testName}</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5 capitalize">{report.testCategory || 'Uncategorized'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={report.status} />
            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium', priorityCfg.color)}>
              <span className={cn('h-1.5 w-1.5 rounded-full', priorityCfg.dot)} />
              {report.priority}
            </span>
          </div>
        </div>

        {/* Status Progress */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-slate-800 dark:text-white mb-4">Test Progress</h2>
          <div className="flex items-center justify-between">
            {STATUS_STEPS.map((step, idx) => {
              const StepIcon = step.icon
              const isCompleted = idx < currentStepIndex
              const isCurrent = idx === currentStepIndex
              return (
                <div key={step.key} className="flex flex-1 items-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors',
                      isCompleted && 'bg-green-100 dark:bg-green-900/30 border-green-500 text-green-700 dark:text-green-400',
                      isCurrent && 'bg-blue-100 dark:bg-blue-900/30 border-blue-500 text-blue-700 dark:text-blue-400',
                      !isCompleted && !isCurrent && 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-400'
                    )}>
                      <StepIcon className="h-5 w-5" />
                    </div>
                    <span className={cn(
                      'text-xs font-medium text-center max-w-[80px]',
                      isCurrent && 'text-blue-600 dark:text-blue-400',
                      !isCompleted && !isCurrent && 'text-slate-400'
                    )}>{step.label}</span>
                  </div>
                  {idx < STATUS_STEPS.length - 1 && (
                    <div className={cn('h-0.5 flex-1 mx-2', idx < currentStepIndex ? 'bg-green-500' : 'bg-slate-200 dark:bg-slate-700')} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-card p-6">
            <h2 className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-3"><User className="h-4 w-4 text-slate-400" />Patient Information</h2>
            <div className="space-y-3">
              <div><p className="text-sm text-slate-500 dark:text-slate-400">Name</p><p className="font-medium text-slate-800 dark:text-white">{patientName}</p></div>
              {patientEmail && <div className="flex items-center gap-2 text-sm"><Mail className="h-3.5 w-3.5 text-slate-400" /><span className="text-slate-600 dark:text-slate-300">{patientEmail}</span></div>}
              {patientPhone && <div className="flex items-center gap-2 text-sm"><Phone className="h-3.5 w-3.5 text-slate-400" /><span className="text-slate-600 dark:text-slate-300">{patientPhone}</span></div>}
            </div>
          </div>
          <div className="glass-card p-6">
            <h2 className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-3"><Stethoscope className="h-4 w-4 text-slate-400" />Requesting Doctor</h2>
            <div className="space-y-3">
              <div><p className="text-sm text-slate-500 dark:text-slate-400">Name</p><p className="font-medium text-slate-800 dark:text-white">Dr. {doctorName}</p></div>
              {doctorEmail && <div className="flex items-center gap-2 text-sm"><Mail className="h-3.5 w-3.5 text-slate-400" /><span className="text-slate-600 dark:text-slate-300">{doctorEmail}</span></div>}
            </div>
          </div>
        </div>

        {/* Test Details */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-3"><FlaskConical className="h-4 w-4 text-slate-400" />Test Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><p className="text-sm text-slate-500 dark:text-slate-400">Test Name</p><p className="font-medium text-slate-800 dark:text-white">{report.testName}</p></div>
            <div><p className="text-sm text-slate-500 dark:text-slate-400">Category</p><p className="font-medium text-slate-800 dark:text-white capitalize">{report.testCategory || 'N/A'}</p></div>
            <div><p className="text-sm text-slate-500 dark:text-slate-400">Requested</p><p className="font-medium text-slate-800 dark:text-white">{report.createdAt ? new Date(report.createdAt).toLocaleString() : 'N/A'}</p></div>
            {report.completedAt && <div><p className="text-sm text-slate-500 dark:text-slate-400">Completed</p><p className="font-medium text-slate-800 dark:text-white">{new Date(report.completedAt).toLocaleString()}</p></div>}
          </div>
        </div>

        {/* Results */}
        {report.status === 'completed' && report.results?.length > 0 && (
          <div className="glass-card p-6">
            <h2 className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-3"><FileText className="h-4 w-4 text-slate-400" />Results</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-slate-200 dark:border-slate-700"><th className="py-2 pr-4 text-left font-medium text-slate-600 dark:text-slate-300">Parameter</th><th className="py-2 pr-4 text-left font-medium text-slate-600 dark:text-slate-300">Value</th><th className="py-2 pr-4 text-left font-medium text-slate-600 dark:text-slate-300">Normal Range</th><th className="py-2 pr-4 text-left font-medium text-slate-600 dark:text-slate-300">Unit</th><th className="py-2 text-left font-medium text-slate-600 dark:text-slate-300">Status</th></tr></thead>
                <tbody>
                  {report.results.map((r, i) => (
                    <tr key={i} className="border-b border-slate-100 dark:border-slate-800 last:border-0">
                      <td className="py-2 pr-4 text-slate-800 dark:text-slate-200">{r.parameter}</td>
                      <td className={cn('py-2 pr-4 font-medium', r.isAbnormal ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-slate-200')}>{r.value}</td>
                      <td className="py-2 pr-4 text-slate-500 dark:text-slate-400">{r.normalRange || '-'}</td>
                      <td className="py-2 pr-4 text-slate-500 dark:text-slate-400">{r.unit || '-'}</td>
                      <td className="py-2">{r.isAbnormal ? <span className="text-xs font-medium text-red-600 bg-red-50 dark:bg-red-900/30 px-2 py-0.5 rounded">Abnormal</span> : <span className="text-xs font-medium text-green-600 bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded">Normal</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {report.remarks && <div className="mt-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3"><p className="text-sm font-medium text-slate-800 dark:text-white">Remarks</p><p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{report.remarks}</p></div>}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          {canAdvance && <Button type="primary" onClick={() => setConfirmOpen(true)} disabled={statusLoading} loading={statusLoading}>{NEXT_ACTION_LABEL[report.status]}</Button>}
          {canEnterResults && <Button type="primary" onClick={() => navigate(\`/lab/results/\${testId}\`)} icon={<FileText className="h-4 w-4" />}>Enter Results</Button>}
          <Button onClick={() => navigate('/lab/queue')}>Back to Queue</Button>
        </div>

        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title={NEXT_ACTION_LABEL[report.status] || 'Update Status'}
          description={\`Are you sure you want to update this test status to "\${NEXT_STATUS[report.status]?.replace('_', ' ')}"?\`}
          confirmText="Confirm"
          onConfirm={handleAdvanceStatus}
        />
      </div>
    </PageTransition>
  )
}
`,

  // 3. EnterResultsPage.jsx
  'pages/lab/EnterResultsPage.jsx': `import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  FlaskConical, ArrowLeft, Plus, Trash2, User, Stethoscope, Save,
} from 'lucide-react'
import { Button, Input, Alert } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageLoader } from '@/components/common/PageLoader'
import { labReportService } from '@/services/labReportService'
import toast from 'react-hot-toast'

const { TextArea } = Input
const EMPTY_ROW = { parameter: '', value: '', normalRange: '', unit: '', isAbnormal: false }

export default function EnterResultsPage() {
  const { testId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [report, setReport] = useState(null)
  const [results, setResults] = useState([{ ...EMPTY_ROW }])
  const [remarks, setRemarks] = useState('')

  useEffect(() => { fetchReport() }, [testId])

  const fetchReport = async () => {
    try {
      setLoading(true)
      const data = await labReportService.getReport(testId)
      setReport(data)
      if (data.results?.length > 0) {
        setResults(data.results.map((r) => ({
          parameter: r.parameter || '', value: r.value || '',
          normalRange: r.normalRange || '', unit: r.unit || '', isAbnormal: r.isAbnormal || false,
        })))
      }
      if (data.remarks) setRemarks(data.remarks)
    } catch { toast.error('Failed to load test details') }
    finally { setLoading(false) }
  }

  const addRow = () => setResults((prev) => [...prev, { ...EMPTY_ROW }])
  const removeRow = (index) => { if (results.length <= 1) return; setResults((prev) => prev.filter((_, i) => i !== index)) }
  const updateRow = (index, field, value) => setResults((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validResults = results.filter((r) => r.parameter.trim() && r.value.trim())
    if (validResults.length === 0) { toast.error('Please enter at least one result with parameter and value'); return }
    try {
      setSubmitting(true)
      await labReportService.enterResults(testId, validResults, remarks)
      toast.success('Results submitted successfully')
      navigate(\`/lab/test/\${testId}\`)
    } catch { toast.error('Failed to submit results') }
    finally { setSubmitting(false) }
  }

  if (loading) return <PageLoader />

  if (!report) {
    return (
      <div className="space-y-6">
        <Button type="text" onClick={() => navigate('/lab/queue')} icon={<ArrowLeft className="h-4 w-4" />}>Back to Queue</Button>
        <div className="text-center py-12"><p className="text-slate-500 dark:text-slate-400">Test report not found.</p></div>
      </div>
    )
  }

  const isCompleted = report.status === 'completed'

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button icon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(\`/lab/test/\${testId}\`)} />
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Enter Results</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-0.5">{report.testName} — {report.testCategory || 'Uncategorized'}</p>
          </div>
        </div>

        {/* Test Summary */}
        <div className="glass-card p-4 flex flex-wrap gap-4">
          <div className="flex items-center gap-2 text-sm"><FlaskConical className="h-4 w-4 text-slate-400" /><span className="font-medium text-slate-800 dark:text-white">{report.testName}</span></div>
          <div className="flex items-center gap-2 text-sm"><User className="h-4 w-4 text-slate-400" /><span className="text-slate-600 dark:text-slate-300">{report.patient?.userId?.name || 'Unknown Patient'}</span></div>
          <div className="flex items-center gap-2 text-sm"><Stethoscope className="h-4 w-4 text-slate-400" /><span className="text-slate-600 dark:text-slate-300">Dr. {report.doctor?.userId?.name || 'Unknown'}</span></div>
          <StatusBadge status={report.status} />
        </div>

        {isCompleted && <Alert type="warning" showIcon message="This test is already completed. Submitting will overwrite existing results." />}

        <form onSubmit={handleSubmit}>
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-800 dark:text-white">Test Parameters</h2>
              <Button size="small" icon={<Plus className="h-3.5 w-3.5" />} onClick={addRow}>Add Row</Button>
            </div>
            <div className="space-y-4">
              <div className="hidden md:grid md:grid-cols-[1fr_1fr_1fr_100px_80px_40px] gap-3 text-sm font-medium text-slate-500 dark:text-slate-400">
                <span>Parameter *</span><span>Value *</span><span>Normal Range</span><span>Unit</span><span>Abnormal</span><span></span>
              </div>
              {results.map((row, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_100px_80px_40px] gap-3 items-start rounded-xl border border-slate-200 dark:border-slate-700 p-3 md:border-0 md:p-0">
                  <div><label className="md:hidden text-xs text-slate-500 dark:text-slate-400 mb-1">Parameter *</label><Input placeholder="e.g. Hemoglobin" value={row.parameter} onChange={(e) => updateRow(index, 'parameter', e.target.value)} /></div>
                  <div><label className="md:hidden text-xs text-slate-500 dark:text-slate-400 mb-1">Value *</label><Input placeholder="e.g. 14.5" value={row.value} onChange={(e) => updateRow(index, 'value', e.target.value)} /></div>
                  <div><label className="md:hidden text-xs text-slate-500 dark:text-slate-400 mb-1">Normal Range</label><Input placeholder="e.g. 12-16" value={row.normalRange} onChange={(e) => updateRow(index, 'normalRange', e.target.value)} /></div>
                  <div><label className="md:hidden text-xs text-slate-500 dark:text-slate-400 mb-1">Unit</label><Input placeholder="g/dL" value={row.unit} onChange={(e) => updateRow(index, 'unit', e.target.value)} /></div>
                  <div className="flex items-center gap-2 md:justify-center md:pt-2">
                    <label className="md:hidden text-xs text-slate-500 dark:text-slate-400">Abnormal</label>
                    <input type="checkbox" checked={row.isAbnormal} onChange={(e) => updateRow(index, 'isAbnormal', e.target.checked)} className="h-4 w-4 rounded border-gray-300 accent-blue-600" />
                  </div>
                  <div className="flex md:pt-1">
                    <Button type="text" size="small" icon={<Trash2 className="h-4 w-4" />} onClick={() => removeRow(index)} disabled={results.length <= 1} danger />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-6 mt-4">
            <h2 className="text-base font-semibold text-slate-800 dark:text-white mb-3">Remarks</h2>
            <TextArea placeholder="Any additional observations or notes..." value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={3} />
          </div>

          <div className="flex gap-3 mt-6">
            <Button type="primary" htmlType="submit" disabled={submitting} loading={submitting} icon={<Save className="h-4 w-4" />}>Submit Results</Button>
            <Button onClick={() => navigate(\`/lab/test/\${testId}\`)}>Cancel</Button>
          </div>
        </form>
      </div>
    </PageTransition>
  )
}
`,

  // 4. InventoryPage.jsx (Lab)
  'pages/lab/InventoryPage.jsx': `import { useState, useEffect, useCallback, useMemo } from 'react'
import { Package, AlertTriangle, RefreshCw, CheckCircle2, Clock } from 'lucide-react'
import { Button, Input, Select, Table as AntTable, Tag } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import PageTransition from '@/components/common/PageTransition'
import { StatsCard } from '@/components/common/StatsCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { inventoryService } from '@/services/inventoryService'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const CATEGORIES = ['reagent', 'kit', 'equipment', 'consumable']

function capitalize(str) { if (!str) return '-'; return str.charAt(0).toUpperCase() + str.slice(1) }

export default function LabInventoryPage() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState([])
  const [lowStockItems, setLowStockItems] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [restockLoading, setRestockLoading] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)

  const stats = useMemo(() => ({
    total: items.length,
    lowStock: lowStockItems.length,
    requested: items.filter((i) => i.restockStatus === 'requested').length,
    approved: items.filter((i) => i.restockStatus === 'approved').length,
  }), [items, lowStockItems])

  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true)
      const params = {}
      if (search) params.search = search
      if (category !== 'all') params.category = category
      const [allItems, lowStock] = await Promise.all([inventoryService.getAll(params), inventoryService.getLowStock()])
      setItems(Array.isArray(allItems) ? allItems : [])
      setLowStockItems(Array.isArray(lowStock) ? lowStock : [])
    } catch { toast.error('Failed to load inventory') }
    finally { setLoading(false) }
  }, [search, category])

  useEffect(() => { fetchInventory() }, [fetchInventory])

  const handleRestockClick = (item) => { setSelectedItem(item); setConfirmOpen(true) }

  const handleConfirmRestock = async () => {
    if (!selectedItem) return
    try {
      setRestockLoading(selectedItem._id)
      await inventoryService.requestRestock(selectedItem._id)
      toast.success(\`Restock requested for \${selectedItem.itemName}\`)
      setConfirmOpen(false)
      fetchInventory()
    } catch { toast.error('Failed to request restock') }
    finally { setRestockLoading(null) }
  }

  if (loading && items.length === 0) return <PageLoader />

  const columns = [
    { title: 'Name', dataIndex: 'itemName', key: 'name', render: (val) => <span className="font-medium text-slate-800 dark:text-white">{val}</span> },
    { title: 'Category', dataIndex: 'category', key: 'category', render: (val) => <span className="capitalize">{capitalize(val)}</span> },
    {
      title: 'Stock', key: 'stock',
      render: (_, row) => {
        const isLow = row.stock < (row.lowStockThreshold || 10)
        return <span className={cn(isLow && 'text-red-600 dark:text-red-400 font-semibold')}>{row.stock} {row.unit || ''}</span>
      },
    },
    { title: 'Threshold', dataIndex: 'lowStockThreshold', key: 'threshold', render: (val) => val ?? 10 },
    {
      title: 'Restock Status', key: 'restockStatus',
      render: (_, row) => (!row.restockStatus || row.restockStatus === 'none') ? <span className="text-slate-400">-</span> : <StatusBadge status={row.restockStatus} />,
    },
    {
      title: 'Last Restocked', dataIndex: 'lastRestocked', key: 'lastRestocked',
      render: (val) => val ? new Date(val).toLocaleDateString() : '-',
    },
    {
      title: 'Actions', key: 'actions', align: 'right',
      render: (_, row) => {
        const isLow = row.stock < (row.lowStockThreshold || 10)
        const canRequest = isLow && (!row.restockStatus || row.restockStatus === 'none')
        return canRequest ? (
          <Button size="small" onClick={() => handleRestockClick(row)} disabled={restockLoading === row._id} loading={restockLoading === row._id}>
            Request Restock
          </Button>
        ) : null
      },
    },
  ]

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Lab Inventory</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage lab supplies and request restocks</p>
          </div>
          <Button icon={<RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />} onClick={fetchInventory}>Refresh</Button>
        </div>

        {lowStockItems.length > 0 && (
          <div className="glass-card border-red-300 dark:border-red-700 bg-red-50/50 dark:bg-red-900/20 p-4 flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
            <p className="text-sm font-medium text-red-800 dark:text-red-300">
              {lowStockItems.length} item{lowStockItems.length !== 1 ? 's are' : ' is'} below low stock threshold
            </p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Total Items" value={stats.total} icon={Package} />
          <StatsCard title="Low Stock" value={stats.lowStock} icon={AlertTriangle} className={stats.lowStock > 0 ? 'border-l-4 border-l-red-500' : ''} />
          <StatsCard title="Restock Requested" value={stats.requested} icon={Clock} className={stats.requested > 0 ? 'border-l-4 border-l-yellow-500' : ''} />
          <StatsCard title="Restock Approved" value={stats.approved} icon={CheckCircle2} className={stats.approved > 0 ? 'border-l-4 border-l-blue-500' : ''} />
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <Input prefix={<SearchOutlined />} placeholder="Search inventory items..." value={search} onChange={(e) => setSearch(e.target.value)} allowClear className="w-full sm:w-64" />
          <Select value={category} onChange={setCategory} className="w-full sm:w-[180px]" options={[{ value: 'all', label: 'All Categories' }, ...CATEGORIES.map((c) => ({ value: c, label: capitalize(c) }))]} />
        </div>

        {items.length === 0 ? (
          <EmptyState icon={Package} title="No inventory items found" description={search || category !== 'all' ? 'Try adjusting your search or category filter.' : 'No inventory items have been added yet.'} />
        ) : (
          <div className="glass-card p-0 overflow-hidden">
            <AntTable columns={columns} dataSource={items} rowKey="_id" pagination={{ pageSize: 15 }} scroll={{ x: 800 }} size="middle" />
          </div>
        )}

        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Request Restock"
          description={\`Are you sure you want to request a restock for "\${selectedItem?.itemName}"? This will notify the admin for approval.\`}
          confirmText="Request Restock"
          onConfirm={handleConfirmRestock}
        />
      </div>
    </PageTransition>
  )
}
`,
};

// Write all files
let written = 0;
for (const [relPath, content] of Object.entries(files)) {
  const fullPath = path.join(base, relPath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(fullPath, content, 'utf8');
  written++;
  console.log(`[${written}/${Object.keys(files).length}] ${relPath}`);
}

console.log(`\nDone! Wrote ${written} lab page files.`);
