const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, 'src', 'pages', 'auth');

const files = {
  'LoginPage.jsx': `import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { PageTransition } from '@/components/common/PageTransition'
import { Input, Button, Alert } from 'antd'
import { MailOutlined, LockOutlined } from '@ant-design/icons'
import { Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const user = await login(email, password)
      toast.success('Login successful!')

      const redirectMap = {
        admin: '/admin/dashboard',
        doctor: '/doctor/dashboard',
        patient: '/patient/dashboard',
        labTechnician: '/lab/dashboard',
      }
      navigate(redirectMap[user.role] || '/login')
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition>
      <div className="glass-card rounded-2xl p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
              <Alert type="error" message={error} showIcon closable onClose={() => setError('')} />
            </motion.div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
            <Input
              size="large"
              prefix={<MailOutlined className="text-slate-400" />}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              type="email"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
            <Input.Password
              size="large"
              prefix={<LockOutlined className="text-slate-400" />}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
          >
            Sign In
          </Button>

          <div className="text-center text-sm text-slate-500 dark:text-slate-400 space-y-1.5 pt-2">
            <p>
              New patient?{' '}
              <Link to="/register/patient" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                Register here
              </Link>
            </p>
            <p>
              Doctor?{' '}
              <Link to="/register/doctor" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                Apply here
              </Link>
              {' | '}
              Lab Tech?{' '}
              <Link to="/register/lab-tech" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                Apply here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </PageTransition>
  )
}
`,

  'RegisterPatientPage.jsx': `import { useState } from 'react'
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
`,

  'RegisterDoctorPage.jsx': `import { useState } from 'react'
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
`,

  'RegisterLabTechPage.jsx': `import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { PageTransition } from '@/components/common/PageTransition'
import { Input, Button, Alert } from 'antd'
import { Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

export default function RegisterLabTechPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState(null)
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    specialization: '', certification: '',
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

      await register('lab-tech', formData)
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
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Lab Technician Registration</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Apply as a lab technician - requires admin approval</p>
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
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Specialization</label>
              <Input size="large" name="specialization" value={form.specialization} onChange={handleChange} placeholder="e.g. Hematology" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Certification</label>
              <Input size="large" name="certification" value={form.certification} onChange={handleChange} placeholder="e.g. ASCP, MLT" />
            </div>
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
`,

  'PendingApprovalPage.jsx': `import { Link } from 'react-router-dom'
import { PageTransition } from '@/components/common/PageTransition'
import { Button } from 'antd'
import { Clock } from 'lucide-react'
import { motion } from 'framer-motion'

export default function PendingApprovalPage() {
  return (
    <PageTransition>
      <div className="glass-card rounded-2xl p-8 text-center">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-500/10"
        >
          <Clock className="h-8 w-8 text-amber-500" />
        </motion.div>

        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Application Under Review</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Your registration is being reviewed by the admin team
        </p>

        <div className="mt-6 glass rounded-xl p-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You will be notified via email once your application has been approved.
            This usually takes 1-2 business days.
          </p>
        </div>

        <div className="mt-6">
          <Link to="/login">
            <Button size="large">Back to Login</Button>
          </Link>
        </div>
      </div>
    </PageTransition>
  )
}
`,
};

for (const [filename, content] of Object.entries(files)) {
  const filePath = path.join(base, filename);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Written:', filePath);
}

console.log('All 5 auth page files written successfully!');
