import { useState, useEffect } from 'react'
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
      navigate(`/lab/test/${testId}`)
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
          <Button icon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(`/lab/test/${testId}`)} />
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
            <Button onClick={() => navigate(`/lab/test/${testId}`)}>Cancel</Button>
          </div>
        </form>
      </div>
    </PageTransition>
  )
}
