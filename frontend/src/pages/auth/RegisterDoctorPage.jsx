import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { PageTransition } from '@/components/common/PageTransition'
import { Input, Button, Alert } from 'antd'
import { Loader2, Upload } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

export default function RegisterDoctorPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState(null)
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    specialization: '', qualification: '', experience: '',
    consultationFee: '', bio: '',
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const formData = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        if (value) formData.append(key, value)
      })
      if (files) {
        Array.from(files).forEach((file) => {
          formData.append('documents', file)
        })
      }

      await register('doctor', formData)
      toast.success('Application submitted! Awaiting admin approval.')
      navigate('/pending-approval')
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
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Doctor Registration</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Apply as a doctor - requires admin approval</p>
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
              <Input size="large" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email *</label>
              <Input size="large" name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password *</label>
              <Input.Password size="large" name="password" value={form.password} onChange={handleChange} required minLength={6} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Phone</label>
              <Input size="large" name="phone" value={form.phone} onChange={handleChange} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Specialization *</label>
              <Input size="large" name="specialization" value={form.specialization} onChange={handleChange} required placeholder="e.g. Cardiology" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Qualification *</label>
              <Input size="large" name="qualification" value={form.qualification} onChange={handleChange} required placeholder="e.g. MBBS, MD" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Experience (years) *</label>
              <Input size="large" name="experience" type="number" min={0} max={60} value={form.experience} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Consultation Fee *</label>
              <Input size="large" name="consultationFee" type="number" min={0} value={form.consultationFee} onChange={handleChange} required />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Bio</label>
            <Input.TextArea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              placeholder="Brief professional bio (max 500 chars)"
              maxLength={500}
              rows={3}
              showCount
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Upload Documents</label>
            <div className="glass rounded-xl p-4">
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setFiles(e.target.files)}
                className="block w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 dark:file:bg-blue-500/10 dark:file:text-blue-400 hover:file:bg-blue-100 dark:hover:file:bg-blue-500/20 file:cursor-pointer file:transition-colors"
              />
              <p className="mt-2 text-xs text-slate-400">Certificates, ID proof (PDF, JPG, PNG)</p>
            </div>
          </div>

          <Button type="primary" htmlType="submit" size="large" block loading={loading}>
            Submit Application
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
