import { useState } from 'react'
import { UserPlus, Check } from 'lucide-react'
import { Button, Input } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { appointmentService } from '@/services/appointmentService'
import toast from 'react-hot-toast'

const { TextArea } = Input

export default function WalkInPatientPage() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(null)
  const [form, setForm] = useState({
    patientName: '',
    patientPhone: '',
    patientEmail: '',
    reason: '',
  })

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.patientName.trim() || !form.patientPhone.trim() || !form.reason.trim()) {
      toast.error('Please fill in all required fields')
      return
    }
    try {
      setLoading(true)
      const data = await appointmentService.walkIn(form)
      setSuccess(data)
      toast.success('Walk-in patient registered successfully')
      setForm({ patientName: '', patientPhone: '', patientEmail: '', reason: '' })
    } catch {
      toast.error('Failed to register walk-in patient')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Walk-in Patient</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Register a walk-in patient for immediate consultation</p>
        </div>

        {success && (
          <div className="glass-card border-green-300 dark:border-green-700 bg-green-50/50 dark:bg-green-900/20 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/50">
                <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="font-semibold text-green-800 dark:text-green-300">Patient Registered Successfully</p>
                <p className="text-sm text-green-700 dark:text-green-400">
                  Token Number: <span className="font-bold text-lg">{success.tokenNumber || 'N/A'}</span>
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
            <UserPlus className="h-5 w-5 text-blue-600" />
            Patient Details
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Patient Name *</label>
                <Input placeholder="Full name" value={form.patientName} onChange={(e) => handleChange('patientName', e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Phone Number *</label>
                <Input placeholder="Phone number" value={form.patientPhone} onChange={(e) => handleChange('patientPhone', e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email (optional)</label>
              <Input type="email" placeholder="Email address" value={form.patientEmail} onChange={(e) => handleChange('patientEmail', e.target.value)} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Reason for Visit *</label>
              <TextArea rows={3} placeholder="Describe the reason for the visit..." value={form.reason} onChange={(e) => handleChange('reason', e.target.value)} />
            </div>

            <Button type="primary" htmlType="submit" disabled={loading} loading={loading} icon={<UserPlus className="h-4 w-4" />}>
              Register Walk-in Patient
            </Button>
          </form>
        </div>
      </div>
    </PageTransition>
  )
}
