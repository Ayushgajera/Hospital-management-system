import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { PageTransition } from '@/components/common/PageTransition'
import { Input, Button, Alert, Select } from 'antd'
import { Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

export default function RegisterPatientPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    dateOfBirth: '', gender: '', bloodGroup: '',
    allergies: '', existingConditions: '',
    emergencyContactName: '', emergencyContactPhone: '', emergencyContactRelation: '',
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        dateOfBirth: form.dateOfBirth || undefined,
        gender: form.gender || undefined,
        bloodGroup: form.bloodGroup || undefined,
        allergies: form.allergies ? form.allergies.split(',').map(s => s.trim()) : [],
        existingConditions: form.existingConditions ? form.existingConditions.split(',').map(s => s.trim()) : [],
        emergencyContact: {
          name: form.emergencyContactName,
          phone: form.emergencyContactPhone,
          relation: form.emergencyContactRelation,
        },
      }

      await register('patient', payload)
      toast.success('Registration successful!')
      navigate('/patient/dashboard')
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition>
      <div className="glass-card rounded-2xl p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Patient Registration</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Create your patient account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
              <Alert type="error" message={error} showIcon closable onClose={() => setError('')} />
            </motion.div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Full Name *</label>
              <Input size="large" name="name" value={form.name} onChange={handleChange} required placeholder="John Doe" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email *</label>
              <Input size="large" name="email" type="email" value={form.email} onChange={handleChange} required placeholder="you@example.com" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password *</label>
              <Input.Password size="large" name="password" value={form.password} onChange={handleChange} required minLength={6} placeholder="Min 6 characters" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Phone</label>
              <Input size="large" name="phone" value={form.phone} onChange={handleChange} placeholder="10-15 digits" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Date of Birth</label>
              <Input size="large" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Gender</label>
              <Select
                size="large"
                className="w-full"
                placeholder="Select gender"
                value={form.gender || undefined}
                onChange={(val) => setForm({ ...form, gender: val })}
                options={[
                  { value: 'Male', label: 'Male' },
                  { value: 'Female', label: 'Female' },
                  { value: 'Other', label: 'Other' },
                ]}
                allowClear
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Blood Group</label>
              <Select
                size="large"
                className="w-full"
                placeholder="Select blood group"
                value={form.bloodGroup || undefined}
                onChange={(val) => setForm({ ...form, bloodGroup: val })}
                options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => ({ value: bg, label: bg }))}
                allowClear
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Allergies (comma-separated)</label>
            <Input size="large" name="allergies" value={form.allergies} onChange={handleChange} placeholder="e.g. Penicillin, Peanuts" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Existing Conditions (comma-separated)</label>
            <Input size="large" name="existingConditions" value={form.existingConditions} onChange={handleChange} placeholder="e.g. Diabetes, Hypertension" />
          </div>

          <div className="glass rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Emergency Contact</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input size="large" name="emergencyContactName" value={form.emergencyContactName} onChange={handleChange} placeholder="Name" />
              <Input size="large" name="emergencyContactPhone" value={form.emergencyContactPhone} onChange={handleChange} placeholder="Phone" />
              <Input size="large" name="emergencyContactRelation" value={form.emergencyContactRelation} onChange={handleChange} placeholder="Relation" />
            </div>
          </div>

          <Button type="primary" htmlType="submit" size="large" block loading={loading}>
            Register
          </Button>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">Sign in</Link>
          </p>
        </form>
      </div>
    </PageTransition>
  )
}
