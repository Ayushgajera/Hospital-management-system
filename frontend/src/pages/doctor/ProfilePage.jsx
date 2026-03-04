import { useState, useEffect } from 'react'
import { User, Save, BadgeCheck, ShieldAlert } from 'lucide-react'
import { Button, Input, Switch, Tag } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { doctorService } from '@/services/doctorService'
import toast from 'react-hot-toast'

const { TextArea } = Input

export default function DoctorProfilePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({
    name: '',
    phone: '',
    bio: '',
    consultationFee: '',
    isAvailable: true,
  })

  useEffect(() => { fetchProfile() }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const data = await doctorService.getProfile()
      setProfile(data)
      setForm({
        name: data.userId?.name || '',
        phone: data.userId?.phone || '',
        bio: data.bio || '',
        consultationFee: data.consultationFee || '',
        isAvailable: data.isAvailable ?? true,
      })
    } catch {
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      await doctorService.updateProfile({
        name: form.name,
        phone: form.phone,
        bio: form.bio,
        consultationFee: Number(form.consultationFee),
        isAvailable: form.isAvailable,
      })
      toast.success('Profile updated successfully')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />

  if (!profile) {
    return (
      <EmptyState
        icon={User}
        title="Unable to load profile"
        description="Something went wrong while fetching your profile."
        action={<Button onClick={fetchProfile}>Try Again</Button>}
      />
    )
  }

  const statusColor = profile.verificationStatus === 'approved'
    ? 'green' : profile.verificationStatus === 'rejected' ? 'red' : 'gold'

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Doctor Profile</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your profile information</p>
          </div>
          <Button type="primary" onClick={handleSave} disabled={saving} loading={saving} icon={<Save className="h-4 w-4" />}>
            Save Changes
          </Button>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Professional Information</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Specialization</p>
              <p className="font-medium text-slate-800 dark:text-white">{profile.specialization || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Qualification</p>
              <p className="font-medium text-slate-800 dark:text-white">{profile.qualification || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Experience</p>
              <p className="font-medium text-slate-800 dark:text-white">{profile.experience ? `${profile.experience} years` : 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Verification Status</p>
              <Tag color={statusColor} icon={profile.verificationStatus === 'approved' ? <BadgeCheck className="inline h-3 w-3 mr-1" /> : profile.verificationStatus === 'rejected' ? <ShieldAlert className="inline h-3 w-3 mr-1" /> : null}>
                {profile.verificationStatus || 'Pending'}
              </Tag>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Edit Profile</h2>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                <Input value={form.name} onChange={(e) => handleChange('name', e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Phone Number</label>
                <Input value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Bio</label>
              <TextArea
                rows={4}
                placeholder="Write a brief description about yourself..."
                value={form.bio}
                onChange={(e) => handleChange('bio', e.target.value)}
                showCount
                maxLength={500}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Consultation Fee (INR)</label>
                <Input type="number" min="0" value={form.consultationFee} onChange={(e) => handleChange('consultationFee', e.target.value)} />
              </div>
              <div className="flex items-center gap-3 pt-6">
                <Switch checked={form.isAvailable} onChange={(checked) => handleChange('isAvailable', checked)} />
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Available for appointments</label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
