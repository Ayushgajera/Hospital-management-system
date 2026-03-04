import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FlaskConical, Loader2, User, Calendar } from 'lucide-react'
import { Button, Input, Select } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { labReportService } from '@/services/labReportService'
import { appointmentService } from '@/services/appointmentService'
import { PageLoader } from '@/components/common/PageLoader'
import toast from 'react-hot-toast'

const TEST_CATEGORIES = [
  'Hematology', 'Biochemistry', 'Microbiology', 'Radiology',
  'Pathology', 'Immunology', 'Urinalysis',
]

const PRIORITIES = [
  { value: 'normal', label: 'Normal', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
  { value: 'urgent', label: 'Urgent', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' },
  { value: 'critical', label: 'Critical', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
]

export default function RequestLabTestPage() {
  const { appointmentId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [fetchingAppointment, setFetchingAppointment] = useState(true)
  const [appointment, setAppointment] = useState(null)
  const [form, setForm] = useState({
    testName: '',
    testCategory: '',
    priority: 'normal',
  })

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const data = await appointmentService.getById(appointmentId)
        setAppointment(data)
      } catch {
        toast.error('Failed to load appointment details')
      } finally {
        setFetchingAppointment(false)
      }
    }
    if (appointmentId) fetchAppointment()
    else setFetchingAppointment(false)
  }, [appointmentId])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.testName.trim() || !form.testCategory) {
      toast.error('Please fill in all required fields')
      return
    }
    try {
      setLoading(true)
      await labReportService.requestTest({
        appointmentId,
        patientId: appointment?.patient?._id,
        testName: form.testName,
        testCategory: form.testCategory,
        priority: form.priority,
      })
      toast.success('Lab test requested successfully')
      navigate('/doctor/opd')
    } catch {
      toast.error('Failed to request lab test')
    } finally {
      setLoading(false)
    }
  }

  if (fetchingAppointment) return <PageLoader />

  const patientName = appointment?.patient?.userId?.name
  const appointmentDate = appointment?.date ? new Date(appointment.date).toLocaleDateString() : null

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Request Lab Test</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Order a lab test for this patient</p>
        </div>

        {appointment && (
          <div className="glass-card p-4 flex flex-wrap gap-4">
            {patientName && (
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-slate-400" />
                <span className="font-medium text-slate-800 dark:text-white">{patientName}</span>
              </div>
            )}
            {appointmentDate && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span className="text-slate-600 dark:text-slate-300">{appointmentDate}</span>
              </div>
            )}
            {appointment.reason && (
              <div className="text-sm text-slate-500 dark:text-slate-400">
                Reason: {appointment.reason}
              </div>
            )}
          </div>
        )}

        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
            <FlaskConical className="h-5 w-5 text-blue-600" />
            Lab Test Details
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Test Name *</label>
              <Input
                placeholder="e.g. Complete Blood Count, Liver Function Test"
                value={form.testName}
                onChange={(e) => handleChange('testName', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Test Category *</label>
              <Select
                value={form.testCategory || undefined}
                onChange={(v) => handleChange('testCategory', v)}
                placeholder="Select category"
                className="w-full"
                options={TEST_CATEGORIES.map((cat) => ({ value: cat.toLowerCase(), label: cat }))}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Priority *</label>
              <div className="flex gap-3">
                {PRIORITIES.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => handleChange('priority', p.value)}
                    className={`rounded-lg border-2 px-4 py-2 text-sm font-medium transition-all ${
                      form.priority === p.value
                        ? `${p.color} border-current ring-2 ring-current/20`
                        : 'border-transparent bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="primary" htmlType="submit" disabled={loading} loading={loading} icon={<FlaskConical className="h-4 w-4" />}>
                Request Lab Test
              </Button>
              <Button onClick={() => navigate(-1)}>Cancel</Button>
            </div>
          </form>
        </div>
      </div>
    </PageTransition>
  )
}
