import { useState, useEffect } from 'react'
import { Save, Loader2 } from 'lucide-react'
import { Button, Input, Select, Divider } from 'antd'
import { PageLoader } from '@/components/common/PageLoader'
import { PageTransition } from '@/components/common/PageTransition'
import { patientService } from '@/services/patientService'
import toast from 'react-hot-toast'

const GENDER_OPTIONS = ['Male', 'Female', 'Other']
const BLOOD_GROUP_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export default function PatientProfilePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '', phone: '', dateOfBirth: '', gender: '', bloodGroup: '',
    allergies: '', existingConditions: '',
    emergencyContact: { name: '', phone: '', relationship: '' },
    address: '',
  })

  useEffect(() => {
    (async () => {
      try {
        const data = await patientService.getProfile()
        setForm({
          name: data.name || '', phone: data.phone || '',
          dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth).toISOString().split('T')[0] : '',
          gender: data.gender || '', bloodGroup: data.bloodGroup || '',
          allergies: Array.isArray(data.allergies) ? data.allergies.join(', ') : data.allergies || '',
          existingConditions: Array.isArray(data.existingConditions) ? data.existingConditions.join(', ') : data.existingConditions || '',
          emergencyContact: { name: data.emergencyContact?.name || '', phone: data.emergencyContact?.phone || '', relationship: data.emergencyContact?.relationship || '' },
          address: data.address || '',
        })
      } catch (err) { toast.error(err.response?.data?.message || 'Failed to load profile') } finally { setLoading(false) }
    })()
  }, [])

  const handleChange = (field, value) => setForm(p => ({ ...p, [field]: value }))
  const handleEC = (field, value) => setForm(p => ({ ...p, emergencyContact: { ...p.emergencyContact, [field]: value } }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('Name is required'); return }
    try { setSaving(true); await patientService.updateProfile(form); toast.success('Profile updated successfully') }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to update profile') } finally { setSaving(false) }
  }

  if (loading) return <PageLoader />

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Profile</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your personal and medical information</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Personal Information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                <Input size="large" value={form.name} onChange={(e) => handleChange('name', e.target.value)} placeholder="Enter your full name" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Phone Number</label>
                <Input size="large" value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} placeholder="Enter your phone number" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Date of Birth</label>
                <input type="date" value={form.dateOfBirth} onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 h-10" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Gender</label>
                <Select size="large" className="w-full" placeholder="Select gender" value={form.gender || undefined} onChange={v => handleChange('gender', v)} options={GENDER_OPTIONS.map(o => ({ value: o, label: o }))} allowClear />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Blood Group</label>
                <Select size="large" className="w-full" placeholder="Select blood group" value={form.bloodGroup || undefined} onChange={v => handleChange('bloodGroup', v)} options={BLOOD_GROUP_OPTIONS.map(o => ({ value: o, label: o }))} allowClear />
              </div>
            </div>
            <div className="space-y-2 mt-4">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Address</label>
              <Input.TextArea value={form.address} onChange={(e) => handleChange('address', e.target.value)} placeholder="Enter your full address" rows={3} />
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Medical Information</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Allergies</label>
                <Input.TextArea value={form.allergies} onChange={(e) => handleChange('allergies', e.target.value)} placeholder="List any known allergies (e.g., Penicillin, Peanuts)" rows={3} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Existing Conditions</label>
                <Input.TextArea value={form.existingConditions} onChange={(e) => handleChange('existingConditions', e.target.value)} placeholder="List any existing medical conditions" rows={3} />
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Emergency Contact</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Contact Name</label>
                <Input size="large" value={form.emergencyContact.name} onChange={(e) => handleEC('name', e.target.value)} placeholder="Emergency contact name" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Contact Phone</label>
                <Input size="large" value={form.emergencyContact.phone} onChange={(e) => handleEC('phone', e.target.value)} placeholder="Phone number" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Relationship</label>
                <Input size="large" value={form.emergencyContact.relationship} onChange={(e) => handleEC('relationship', e.target.value)} placeholder="e.g., Spouse, Parent" />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="primary" htmlType="submit" size="large" loading={saving} icon={<Save className="h-4 w-4" />}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </PageTransition>
  )
}
