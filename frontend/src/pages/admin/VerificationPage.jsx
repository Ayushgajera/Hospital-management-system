import { useState, useEffect } from 'react'
import { ShieldCheck, Mail, Phone, Calendar, Loader2, Stethoscope, FlaskConical, Clock } from 'lucide-react'
import { Button, Tabs, Tag, Modal, Input } from 'antd'
import { motion } from 'framer-motion'
import PageTransition from '@/components/common/PageTransition'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { cardHover } from '@/config/motionVariants'
import { adminService } from '@/services/adminService'
import toast from 'react-hot-toast'

const { TextArea } = Input

export default function VerificationPage() {
  const [loading, setLoading] = useState(true)
  const [doctors, setDoctors] = useState([])
  const [labTechnicians, setLabTechnicians] = useState([])
  const [activeTab, setActiveTab] = useState('doctors')
  const [actionLoading, setActionLoading] = useState(null)
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => { fetchVerifications() }, [])

  const fetchVerifications = async () => {
    try {
      setLoading(true)
      const data = await adminService.getVerifications()
      setDoctors(data?.doctors || [])
      setLabTechnicians(data?.labTechnicians || [])
    } catch { toast.error('Failed to load verifications') }
    finally { setLoading(false) }
  }

  const handleApprove = async (userId) => {
    try {
      setActionLoading(userId)
      await adminService.verifyUser(userId, 'approve')
      toast.success('Application approved')
      fetchVerifications()
    } catch { toast.error('Failed to approve application') }
    finally { setActionLoading(null) }
  }

  const handleRejectClick = (user) => { setRejectTarget(user); setRejectReason(''); setRejectDialogOpen(true) }

  const handleRejectConfirm = async () => {
    if (!rejectTarget) return
    const userId = rejectTarget.userId?._id || rejectTarget._id
    try {
      setActionLoading(userId)
      await adminService.verifyUser(userId, 'reject', rejectReason)
      toast.success('Application rejected')
      setRejectDialogOpen(false)
      fetchVerifications()
    } catch { toast.error('Failed to reject application') }
    finally { setActionLoading(null) }
  }

  if (loading) return <PageLoader />

  const renderCard = (applicant, type) => {
    const user = applicant.userId || applicant
    const userId = user._id
    const isLoading = actionLoading === userId

    return (
      <AnimatedListItem key={userId}>
        <motion.div className="glass-card p-6" variants={cardHover} whileHover="hover">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-blue-100 dark:bg-blue-900/30 p-2.5">
                {type === 'doctor' ? <Stethoscope className="h-5 w-5 text-blue-600 dark:text-blue-400" /> : <FlaskConical className="h-5 w-5 text-blue-600 dark:text-blue-400" />}
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-white">{user.name}</h3>
                <Tag className="mt-0.5">{type === 'doctor' ? 'Doctor' : 'Lab Technician'}</Tag>
              </div>
            </div>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"><Mail className="h-3.5 w-3.5" /><span>{user.email}</span></div>
            {user.phone && <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"><Phone className="h-3.5 w-3.5" /><span>{user.phone}</span></div>}
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"><Calendar className="h-3.5 w-3.5" /><span>Applied {new Date(user.createdAt).toLocaleDateString()}</span></div>
          </div>

          {type === 'doctor' && (
            <div className="flex flex-wrap gap-2 mb-4">
              {applicant.specialization && <Tag color="blue">{applicant.specialization}</Tag>}
              {applicant.experience != null && <Tag color="cyan"><Clock className="inline h-3 w-3 mr-1" />{applicant.experience} yrs exp</Tag>}
              {applicant.qualification && <Tag color="geekblue">{applicant.qualification}</Tag>}
            </div>
          )}

          {type === 'labTechnician' && applicant.specialization && (
            <div className="flex flex-wrap gap-2 mb-4"><Tag color="blue">{applicant.specialization}</Tag></div>
          )}

          <div className="flex gap-2">
            <Button type="primary" size="small" className="flex-1" onClick={() => handleApprove(userId)} disabled={isLoading} loading={isLoading}>Approve</Button>
            <Button danger size="small" className="flex-1" onClick={() => handleRejectClick(applicant)} disabled={isLoading}>Reject</Button>
          </div>
        </motion.div>
      </AnimatedListItem>
    )
  }

  const tabItems = [
    {
      key: 'doctors',
      label: `Doctors (${doctors.length})`,
      children: doctors.length === 0
        ? <EmptyState icon={ShieldCheck} title="No pending doctor applications" description="All doctor applications have been reviewed." />
        : <AnimatedList className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{doctors.map(doc => renderCard(doc, 'doctor'))}</AnimatedList>,
    },
    {
      key: 'labTechnicians',
      label: `Lab Technicians (${labTechnicians.length})`,
      children: labTechnicians.length === 0
        ? <EmptyState icon={ShieldCheck} title="No pending lab technician applications" description="All lab technician applications have been reviewed." />
        : <AnimatedList className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{labTechnicians.map(tech => renderCard(tech, 'labTechnician'))}</AnimatedList>,
    },
  ]

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Verification Center</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Review pending applications</p>
        </div>

        <Tabs items={tabItems} activeKey={activeTab} onChange={setActiveTab} />

        <Modal
          open={rejectDialogOpen}
          onCancel={() => setRejectDialogOpen(false)}
          title="Reject Application"
          onOk={handleRejectConfirm}
          confirmLoading={!!actionLoading}
          okText="Reject Application"
          okButtonProps={{ danger: true }}
        >
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
            Provide a reason for rejecting this application. The applicant will be notified.
          </p>
          <TextArea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Enter rejection reason..." rows={3} />
        </Modal>
      </div>
    </PageTransition>
  )
}
