import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  FlaskConical, User, Stethoscope, Clock, Phone, Mail,
  ArrowLeft, FileText, CheckCircle2, ClipboardList, Upload,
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
  const [uploadLoading, setUploadLoading] = useState(false)
  const fileInputRef = useRef(null)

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
      toast.success(`Status updated to ${nextStatus.replace('_', ' ')}`)
      setConfirmOpen(false)
    } catch { toast.error('Failed to update status') }
    finally { setStatusLoading(false) }
  }

  const handleUploadReport = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.type !== 'application/pdf') {
      toast.error('Please select a PDF file')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be under 10MB')
      return
    }
    try {
      setUploadLoading(true)
      const updated = await labReportService.uploadReport(testId, file)
      setReport(updated)
      toast.success('Report PDF uploaded successfully')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to upload report')
    } finally {
      setUploadLoading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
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
          {canEnterResults && <Button type="primary" onClick={() => navigate(`/lab/results/${testId}`)} icon={<FileText className="h-4 w-4" />}>Enter Results</Button>}
          {report.status === 'completed' && (
            <>
              <input
                type="file"
                ref={fileInputRef}
                accept=".pdf"
                className="hidden"
                onChange={handleUploadReport}
              />
              <Button
                icon={<Upload className="h-4 w-4" />}
                loading={uploadLoading}
                onClick={() => fileInputRef.current?.click()}
              >
                {report.reportFile ? 'Replace Report PDF' : 'Upload Report PDF'}
              </Button>
            </>
          )}
          {report.reportFile && (
            <Button
              icon={<FileText className="h-4 w-4" />}
              onClick={() => window.open(report.reportFile, '_blank')}
            >
              View Report PDF
            </Button>
          )}
          <Button onClick={() => navigate('/lab/queue')}>Back to Queue</Button>
        </div>

        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title={NEXT_ACTION_LABEL[report.status] || 'Update Status'}
          description={`Are you sure you want to update this test status to "${NEXT_STATUS[report.status]?.replace('_', ' ')}"?`}
          confirmText="Confirm"
          onConfirm={handleAdvanceStatus}
        />
      </div>
    </PageTransition>
  )
}
