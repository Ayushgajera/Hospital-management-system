const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, 'src');

const files = {
  // 1. VerificationPage.jsx
  'pages/admin/VerificationPage.jsx': `import { useState, useEffect } from 'react'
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
      label: \`Doctors (\${doctors.length})\`,
      children: doctors.length === 0
        ? <EmptyState icon={ShieldCheck} title="No pending doctor applications" description="All doctor applications have been reviewed." />
        : <AnimatedList className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{doctors.map(doc => renderCard(doc, 'doctor'))}</AnimatedList>,
    },
    {
      key: 'labTechnicians',
      label: \`Lab Technicians (\${labTechnicians.length})\`,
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
`,

  // 2. UserManagementPage.jsx
  'pages/admin/UserManagementPage.jsx': `import { useState, useEffect, useCallback } from 'react'
import { Users, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button, Select, Table as AntTable } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import PageTransition from '@/components/common/PageTransition'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { SearchInput } from '@/components/common/SearchInput'
import { adminService } from '@/services/adminService'
import toast from 'react-hot-toast'

function capitalize(str) {
  if (!str) return ''
  if (str === 'labTechnician') return 'Lab Technician'
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export default function UserManagementPage() {
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [role, setRole] = useState('all')
  const [search, setSearch] = useState('')
  const [toggleDialogOpen, setToggleDialogOpen] = useState(false)
  const [userToToggle, setUserToToggle] = useState(null)

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true)
      const params = { page, limit: 20 }
      if (role !== 'all') params.role = role
      if (search) params.search = search
      const data = await adminService.getUsers(params)
      setUsers(data?.users || [])
      setTotal(data?.total || 0)
      setPages(data?.pages || 1)
    } catch { toast.error('Failed to load users') }
    finally { setLoading(false) }
  }, [page, role, search])

  useEffect(() => { fetchUsers() }, [fetchUsers])
  useEffect(() => { setPage(1) }, [role, search])

  const handleToggleClick = (user) => { setUserToToggle(user); setToggleDialogOpen(true) }

  const handleToggleConfirm = async () => {
    if (!userToToggle) return
    try {
      await adminService.toggleUserStatus(userToToggle._id)
      toast.success(\`User \${userToToggle.isActive ? 'deactivated' : 'activated'}\`)
      fetchUsers()
    } catch { toast.error('Failed to update user status'); throw new Error('Failed') }
  }

  if (loading && users.length === 0) return <PageLoader />

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name', render: (val) => <span className="font-medium text-slate-800 dark:text-white">{val}</span> },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Role', dataIndex: 'role', key: 'role', render: (val) => capitalize(val) },
    { title: 'Status', key: 'status', render: (_, record) => <StatusBadge status={record.isActive ? 'active' : 'inactive'} /> },
    { title: 'Joined', dataIndex: 'createdAt', key: 'joined', render: (val) => new Date(val).toLocaleDateString() },
    {
      title: 'Actions', key: 'actions',
      render: (_, record) => (
        <Button size="small" onClick={() => handleToggleClick(record)}>
          {record.isActive ? 'Deactivate' : 'Activate'}
        </Button>
      ),
    },
  ]

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">User Management</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage all system users</p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name..." className="w-full sm:w-64" />
          <Select
            value={role} onChange={setRole} className="w-full sm:w-[180px]"
            options={[
              { value: 'all', label: 'All Roles' },
              { value: 'patient', label: 'Patient' },
              { value: 'doctor', label: 'Doctor' },
              { value: 'labTechnician', label: 'Lab Technician' },
              { value: 'admin', label: 'Admin' },
            ]}
          />
          <p className="text-sm text-slate-500 dark:text-slate-400 ml-auto">{total} user{total !== 1 ? 's' : ''} found</p>
        </div>

        {users.length === 0 ? (
          <EmptyState icon={Users} title="No users found" description="Try adjusting your search or filter criteria." />
        ) : (
          <div className="glass-card p-0 overflow-hidden">
            <AntTable columns={columns} dataSource={users} rowKey="_id" pagination={false} scroll={{ x: 700 }} size="middle" />
          </div>
        )}

        {pages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">Page {page} of {pages}</p>
            <div className="flex gap-2">
              <Button size="small" onClick={() => setPage(p => p - 1)} disabled={page <= 1} icon={<ChevronLeft className="h-4 w-4" />}>Previous</Button>
              <Button size="small" onClick={() => setPage(p => p + 1)} disabled={page >= pages}>Next<ChevronRight className="ml-1 h-4 w-4" /></Button>
            </div>
          </div>
        )}

        <ConfirmDialog
          open={toggleDialogOpen}
          onOpenChange={setToggleDialogOpen}
          title={\`\${userToToggle?.isActive ? 'Deactivate' : 'Activate'} User\`}
          description={\`Are you sure you want to \${userToToggle?.isActive ? 'deactivate' : 'activate'} \${userToToggle?.name}? \${userToToggle?.isActive ? 'They will no longer be able to access the system.' : 'They will regain access to the system.'}\`}
          confirmText={userToToggle?.isActive ? 'Deactivate' : 'Activate'}
          variant={userToToggle?.isActive ? 'destructive' : 'default'}
          onConfirm={handleToggleConfirm}
        />
      </div>
    </PageTransition>
  )
}
`,

  // 3. BedGridPage.jsx
  'pages/admin/BedGridPage.jsx': `import { useState, useEffect, useMemo } from 'react'
import { Bed, Plus, Loader2, User, Stethoscope, Calendar } from 'lucide-react'
import { Button, Input, Select, Modal, Tag } from 'antd'
import { motion } from 'framer-motion'
import PageTransition from '@/components/common/PageTransition'
import { StatsCard } from '@/components/common/StatsCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { bedService } from '@/services/bedService'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const WARDS = ['ICU', 'General', 'Emergency', 'Pediatric', 'Maternity']
const BED_STATUSES = ['available', 'occupied', 'maintenance']

export default function BedGridPage() {
  const [loading, setLoading] = useState(true)
  const [grid, setGrid] = useState(null)
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [newBed, setNewBed] = useState({ bedNumber: '', ward: '', status: 'available' })
  const [addLoading, setAddLoading] = useState(false)
  const [selectedBed, setSelectedBed] = useState(null)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [statusLoading, setStatusLoading] = useState(false)
  const [releaseDialogOpen, setReleaseDialogOpen] = useState(false)

  useEffect(() => { fetchGrid() }, [])

  const fetchGrid = async () => {
    try { setLoading(true); const data = await bedService.getGrid(); setGrid(data) }
    catch { toast.error('Failed to load bed data') }
    finally { setLoading(false) }
  }

  const summary = useMemo(() => {
    if (!grid) return { total: 0, available: 0, occupied: 0, maintenance: 0 }
    return Object.values(grid).reduce(
      (acc, ward) => ({ total: acc.total + (ward.total || 0), available: acc.available + (ward.available || 0), occupied: acc.occupied + (ward.occupied || 0), maintenance: acc.maintenance + (ward.maintenance || 0) }),
      { total: 0, available: 0, occupied: 0, maintenance: 0 }
    )
  }, [grid])

  const handleAddBed = async () => {
    if (!newBed.bedNumber || !newBed.ward) { toast.error('Please fill in all required fields'); return }
    try { setAddLoading(true); await bedService.create(newBed); toast.success('Bed added successfully'); setAddDialogOpen(false); setNewBed({ bedNumber: '', ward: '', status: 'available' }); fetchGrid() }
    catch { toast.error('Failed to add bed') }
    finally { setAddLoading(false) }
  }

  const handleStatusChange = async () => {
    if (!selectedBed || !newStatus) return
    try { setStatusLoading(true); await bedService.updateStatus(selectedBed._id, newStatus); toast.success('Bed status updated'); setDetailDialogOpen(false); fetchGrid() }
    catch { toast.error('Failed to update status') }
    finally { setStatusLoading(false) }
  }

  const handleRelease = async () => {
    if (!selectedBed) return
    try { await bedService.release(selectedBed._id); toast.success('Bed released successfully'); setReleaseDialogOpen(false); setDetailDialogOpen(false); fetchGrid() }
    catch { toast.error('Failed to release bed'); throw new Error('Failed') }
  }

  const handleBedClick = (bed) => { setSelectedBed(bed); setNewStatus(bed.status); setDetailDialogOpen(true) }

  if (loading) return <PageLoader />

  if (!grid) return <EmptyState icon={Bed} title="Failed to load bed data" description="Could not retrieve bed grid information." action={<Button onClick={fetchGrid}>Try Again</Button>} />

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Bed Management</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Visual bed grid by ward</p>
          </div>
          <Button type="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setAddDialogOpen(true)}>Add Bed</Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Total Beds" value={summary.total} icon={Bed} />
          <StatsCard title="Available" value={summary.available} icon={Bed} className="border-l-4 border-l-green-500" />
          <StatsCard title="Occupied" value={summary.occupied} icon={Bed} className="border-l-4 border-l-red-500" />
          <StatsCard title="Maintenance" value={summary.maintenance} icon={Bed} className="border-l-4 border-l-yellow-500" />
        </div>

        <div className="flex flex-wrap gap-4 text-sm">
          <span className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-green-400" /> Available</span>
          <span className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-red-400" /> Occupied</span>
          <span className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-yellow-400" /> Maintenance</span>
        </div>

        <AnimatedList className="space-y-4">
          {Object.entries(grid).map(([wardName, wardData]) => (
            <AnimatedListItem key={wardName}>
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-white">{wardName} Ward</h3>
                  <span className="text-sm text-slate-500 dark:text-slate-400">{wardData.available} available / {wardData.total} total</span>
                </div>
                {wardData.beds?.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                    {wardData.beds.map((bed) => (
                      <motion.button
                        key={bed._id}
                        onClick={() => handleBedClick(bed)}
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        className={cn(
                          'rounded-xl border p-3 text-center text-sm transition-all cursor-pointer',
                          bed.status === 'available' && 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 hover:shadow-green-200/50',
                          bed.status === 'occupied' && 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 hover:shadow-red-200/50',
                          bed.status === 'maintenance' && 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 hover:shadow-yellow-200/50'
                        )}
                      >
                        <p className="font-bold text-xs text-slate-800 dark:text-white">{bed.bedNumber}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize mt-0.5">{bed.status}</p>
                        {bed.patient && <p className="text-[10px] mt-1 truncate text-slate-500 dark:text-slate-400">{bed.patient.userId?.name || 'Patient'}</p>}
                      </motion.button>
                    ))}
                  </div>
                ) : <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">No beds in this ward</p>}
              </div>
            </AnimatedListItem>
          ))}
        </AnimatedList>

        {/* Bed Detail Modal */}
        <Modal open={detailDialogOpen} onCancel={() => setDetailDialogOpen(false)} title={\`Bed \${selectedBed?.bedNumber}\`}
          footer={[
            selectedBed?.status === 'occupied' && <Button key="release" danger onClick={() => setReleaseDialogOpen(true)}>Release Bed</Button>,
            <Button key="close" onClick={() => setDetailDialogOpen(false)}>Close</Button>,
          ].filter(Boolean)}
        >
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{selectedBed?.ward} Ward</p>
          <div className="space-y-4">
            <div className="flex items-center gap-2"><span className="text-sm font-medium">Status:</span><StatusBadge status={selectedBed?.status} /></div>
            {selectedBed?.patient && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                <div className="flex items-center gap-2 text-sm"><User className="h-4 w-4 text-slate-400" /><span className="font-medium text-slate-800 dark:text-white">{selectedBed.patient.userId?.name || 'Unknown Patient'}</span></div>
                {selectedBed.doctor && <div className="flex items-center gap-2 text-sm"><Stethoscope className="h-4 w-4 text-slate-400" /><span className="text-slate-600 dark:text-slate-300">Dr. {selectedBed.doctor.userId?.name || 'Unknown'}</span></div>}
                {selectedBed.admissionDate && <div className="flex items-center gap-2 text-sm"><Calendar className="h-4 w-4 text-slate-400" /><span className="text-slate-600 dark:text-slate-300">Admitted {new Date(selectedBed.admissionDate).toLocaleDateString()}</span></div>}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Change Status</label>
              <div className="flex gap-2">
                <Select value={newStatus} onChange={setNewStatus} className="flex-1" options={BED_STATUSES.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))} />
                <Button onClick={handleStatusChange} disabled={newStatus === selectedBed?.status || statusLoading} loading={statusLoading}>Update</Button>
              </div>
            </div>
          </div>
        </Modal>

        {/* Add Bed Modal */}
        <Modal open={addDialogOpen} onCancel={() => setAddDialogOpen(false)} title="Add New Bed" onOk={handleAddBed} confirmLoading={addLoading} okText="Add Bed">
          <div className="space-y-4">
            <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Bed Number</label><Input value={newBed.bedNumber} onChange={(e) => setNewBed({ ...newBed, bedNumber: e.target.value })} placeholder="e.g. ICU-101" /></div>
            <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Ward</label><Select value={newBed.ward || undefined} onChange={(v) => setNewBed({ ...newBed, ward: v })} placeholder="Select ward" className="w-full" options={WARDS.map((w) => ({ value: w, label: w }))} /></div>
            <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Initial Status</label><Select value={newBed.status} onChange={(v) => setNewBed({ ...newBed, status: v })} className="w-full" options={BED_STATUSES.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))} /></div>
          </div>
        </Modal>

        <ConfirmDialog open={releaseDialogOpen} onOpenChange={setReleaseDialogOpen} title="Release Bed" description={\`Release bed \${selectedBed?.bedNumber} and discharge the patient? This will make the bed available.\`} confirmText="Release" variant="destructive" onConfirm={handleRelease} />
      </div>
    </PageTransition>
  )
}
`,

  // 4. PharmacyPage.jsx
  'pages/admin/PharmacyPage.jsx': `import { useState, useEffect, useCallback } from 'react'
import { Pill, Plus, AlertTriangle, Edit, Trash2, Package } from 'lucide-react'
import { Button, Input, Select, Switch, Modal, Table as AntTable, Tag } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import PageTransition from '@/components/common/PageTransition'
import { StatsCard } from '@/components/common/StatsCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { SearchInput } from '@/components/common/SearchInput'
import { medicineService } from '@/services/medicineService'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const { TextArea } = Input
const CATEGORIES = ['antibiotic', 'painkiller', 'antiviral', 'antifungal', 'vitamin', 'supplement', 'antiseptic', 'other']
const UNITS = ['tablet', 'capsule', 'ml', 'mg', 'bottle', 'strip', 'vial', 'tube']

const emptyForm = { name: '', genericName: '', category: '', manufacturer: '', price: '', stock: '', lowStockThreshold: '20', unit: 'tablet', requiresPrescription: true, description: '' }

export default function PharmacyPage() {
  const [loading, setLoading] = useState(true)
  const [medicines, setMedicines] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [lowStockCount, setLowStockCount] = useState(0)
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingMedicine, setEditingMedicine] = useState(null)
  const [formData, setFormData] = useState({ ...emptyForm })
  const [formLoading, setFormLoading] = useState(false)
  const [restockDialogOpen, setRestockDialogOpen] = useState(false)
  const [restockMedicine, setRestockMedicine] = useState(null)
  const [restockQty, setRestockQty] = useState('')
  const [restockLoading, setRestockLoading] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [medicineToDelete, setMedicineToDelete] = useState(null)

  const fetchMedicines = useCallback(async () => {
    try { setLoading(true); const params = { page, limit: 20 }; if (search) params.search = search; if (category !== 'all') params.category = category; const data = await medicineService.getAll(params); setMedicines(data?.medicines || []); setTotal(data?.total || 0); setPages(data?.pages || 1) }
    catch { toast.error('Failed to load medicines') }
    finally { setLoading(false) }
  }, [page, search, category])

  const fetchLowStock = async () => { try { const data = await medicineService.getLowStock(); setLowStockCount(Array.isArray(data) ? data.length : 0) } catch {} }

  useEffect(() => { fetchMedicines() }, [fetchMedicines])
  useEffect(() => { fetchLowStock() }, [])
  useEffect(() => { setPage(1) }, [search, category])

  const updateField = (field, value) => setFormData(prev => ({ ...prev, [field]: value }))

  const handleAddClick = () => { setEditingMedicine(null); setFormData({ ...emptyForm }); setFormDialogOpen(true) }
  const handleEditClick = (med) => { setEditingMedicine(med); setFormData({ name: med.name || '', genericName: med.genericName || '', category: med.category || '', manufacturer: med.manufacturer || '', price: String(med.price ?? ''), stock: String(med.stock ?? ''), lowStockThreshold: String(med.lowStockThreshold ?? 20), unit: med.unit || 'tablet', requiresPrescription: med.requiresPrescription ?? true, description: med.description || '' }); setFormDialogOpen(true) }

  const handleFormSubmit = async () => {
    if (!formData.name || !formData.price) { toast.error('Name and price are required'); return }
    try { setFormLoading(true); const payload = { ...formData, price: Number(formData.price), stock: Number(formData.stock) || 0, lowStockThreshold: Number(formData.lowStockThreshold) || 20 }; if (editingMedicine) { await medicineService.update(editingMedicine._id, payload); toast.success('Medicine updated') } else { await medicineService.create(payload); toast.success('Medicine added') }; setFormDialogOpen(false); fetchMedicines(); fetchLowStock() }
    catch { toast.error(editingMedicine ? 'Failed to update medicine' : 'Failed to add medicine') }
    finally { setFormLoading(false) }
  }

  const handleRestockClick = (med) => { setRestockMedicine(med); setRestockQty(''); setRestockDialogOpen(true) }
  const handleRestock = async () => {
    const qty = Number(restockQty); if (!qty || qty <= 0) { toast.error('Enter a valid quantity'); return }
    try { setRestockLoading(true); await medicineService.restock(restockMedicine._id, qty); toast.success(\`Restocked \${qty} \${restockMedicine.unit || 'units'}\`); setRestockDialogOpen(false); fetchMedicines(); fetchLowStock() }
    catch { toast.error('Failed to restock') }
    finally { setRestockLoading(false) }
  }

  const handleDeleteConfirm = async () => {
    try { await medicineService.remove(medicineToDelete._id); toast.success('Medicine deleted'); fetchMedicines(); fetchLowStock() }
    catch { toast.error('Failed to delete medicine'); throw new Error('Failed') }
  }

  if (loading && medicines.length === 0) return <PageLoader />

  const columns = [
    { title: 'Name', key: 'name', render: (_, med) => (<div><p className="font-medium text-slate-800 dark:text-white">{med.name}</p>{med.genericName && <p className="text-xs text-slate-500 dark:text-slate-400">{med.genericName}</p>}</div>) },
    { title: 'Category', dataIndex: 'category', key: 'category', render: (val) => <span className="capitalize">{val || '-'}</span> },
    { title: 'Stock', key: 'stock', render: (_, med) => { const isLow = med.stock < (med.lowStockThreshold || 20); return <span className={cn(isLow && 'text-red-600 dark:text-red-400 font-semibold')}>{med.stock} {med.unit || ''}</span> } },
    { title: 'Price', dataIndex: 'price', key: 'price', render: (val) => \`$\${val?.toFixed(2)}\` },
    { title: 'Status', key: 'status', render: (_, med) => { const isLow = med.stock < (med.lowStockThreshold || 20); return isLow ? <Tag color="red">Low Stock</Tag> : <Tag color="green">In Stock</Tag> } },
    { title: 'Actions', key: 'actions', align: 'right', render: (_, med) => (
      <div className="flex items-center justify-end gap-1">
        <Button size="small" onClick={() => handleRestockClick(med)}>Restock</Button>
        <Button type="text" size="small" icon={<Edit className="h-4 w-4" />} onClick={() => handleEditClick(med)} />
        <Button type="text" size="small" icon={<Trash2 className="h-4 w-4" />} danger onClick={() => { setMedicineToDelete(med); setDeleteDialogOpen(true) }} />
      </div>
    )},
  ]

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><h1 className="text-2xl font-bold text-slate-800 dark:text-white">Pharmacy</h1><p className="text-slate-500 dark:text-slate-400 mt-1">Medicine inventory management</p></div>
          <Button type="primary" icon={<Plus className="h-4 w-4" />} onClick={handleAddClick}>Add Medicine</Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatsCard title="Total Medicines" value={total} icon={Pill} />
          <StatsCard title="Low Stock Alerts" value={lowStockCount} icon={AlertTriangle} className={lowStockCount > 0 ? 'border-l-4 border-l-red-500' : ''} />
          <StatsCard title="Categories" value={CATEGORIES.length} icon={Package} />
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <SearchInput value={search} onChange={setSearch} placeholder="Search medicines..." className="w-full sm:w-64" />
          <Select value={category} onChange={setCategory} className="w-full sm:w-[180px]" options={[{ value: 'all', label: 'All Categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))]} />
        </div>

        {medicines.length === 0 ? (
          <EmptyState icon={Pill} title="No medicines found" description="Try adjusting your search or add a new medicine." action={<Button onClick={handleAddClick}>Add Medicine</Button>} />
        ) : (
          <div className="glass-card p-0 overflow-hidden">
            <AntTable columns={columns} dataSource={medicines} rowKey="_id" pagination={{ current: page, pageSize: 20, total, onChange: (p) => setPage(p) }} scroll={{ x: 700 }} size="middle" />
          </div>
        )}

        {/* Add/Edit Modal */}
        <Modal open={formDialogOpen} onCancel={() => setFormDialogOpen(false)} title={editingMedicine ? 'Edit Medicine' : 'Add Medicine'} onOk={handleFormSubmit} confirmLoading={formLoading} okText={editingMedicine ? 'Update' : 'Add Medicine'} width={600}>
          <div className="grid gap-4 py-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Name *</label><Input value={formData.name} onChange={(e) => updateField('name', e.target.value)} placeholder="Medicine name" /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Generic Name</label><Input value={formData.genericName} onChange={(e) => updateField('genericName', e.target.value)} placeholder="Generic name" /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Category</label><Select value={formData.category || undefined} onChange={(v) => updateField('category', v)} placeholder="Select category" className="w-full" options={CATEGORIES.map((c) => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))} /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Manufacturer</label><Input value={formData.manufacturer} onChange={(e) => updateField('manufacturer', e.target.value)} placeholder="Manufacturer" /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Price ($) *</label><Input type="number" min="0" step="0.01" value={formData.price} onChange={(e) => updateField('price', e.target.value)} placeholder="0.00" /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Stock</label><Input type="number" min="0" value={formData.stock} onChange={(e) => updateField('stock', e.target.value)} placeholder="0" /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Low Threshold</label><Input type="number" min="0" value={formData.lowStockThreshold} onChange={(e) => updateField('lowStockThreshold', e.target.value)} placeholder="20" /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Unit</label><Select value={formData.unit} onChange={(v) => updateField('unit', v)} className="w-full" options={UNITS.map((u) => ({ value: u, label: u.charAt(0).toUpperCase() + u.slice(1) }))} /></div>
              <div className="flex items-center gap-3 pt-6"><Switch checked={formData.requiresPrescription} onChange={(v) => updateField('requiresPrescription', v)} /><label className="text-sm text-slate-700 dark:text-slate-300">Requires Prescription</label></div>
            </div>
            <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label><TextArea value={formData.description} onChange={(e) => updateField('description', e.target.value)} placeholder="Optional description..." rows={2} /></div>
          </div>
        </Modal>

        {/* Restock Modal */}
        <Modal open={restockDialogOpen} onCancel={() => setRestockDialogOpen(false)} title={\`Restock: \${restockMedicine?.name}\`} onOk={handleRestock} confirmLoading={restockLoading} okText="Restock">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">Current stock: {restockMedicine?.stock} {restockMedicine?.unit || 'units'}</p>
          <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Quantity to Add</label><Input type="number" min="1" value={restockQty} onChange={(e) => setRestockQty(e.target.value)} placeholder="Enter quantity" /></div>
        </Modal>

        <ConfirmDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} title="Delete Medicine" description={\`Are you sure you want to delete "\${medicineToDelete?.name}"? This action cannot be undone.\`} confirmText="Delete" variant="destructive" onConfirm={handleDeleteConfirm} />
      </div>
    </PageTransition>
  )
}
`,

  // 5. InventoryApprovalsPage.jsx
  'pages/admin/InventoryApprovalsPage.jsx': `import { useState, useEffect, useCallback, useMemo } from 'react'
import { Package, AlertTriangle, Loader2 } from 'lucide-react'
import { Button, Input, Tabs, Modal } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { DataTable } from '@/components/common/DataTable'
import { StatusBadge } from '@/components/common/StatusBadge'
import { StatsCard } from '@/components/common/StatsCard'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { inventoryService } from '@/services/inventoryService'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

function capitalize(str) { if (!str) return '-'; return str.charAt(0).toUpperCase() + str.slice(1) }

export default function InventoryApprovalsPage() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState([])
  const [lowStockItems, setLowStockItems] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [actionLoading, setActionLoading] = useState(null)
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false)
  const [completeItem, setCompleteItem] = useState(null)
  const [completeQty, setCompleteQty] = useState('')

  const fetchInventory = useCallback(async () => {
    try { setLoading(true); const [allItems, lowStock] = await Promise.all([inventoryService.getAll(), inventoryService.getLowStock()]); setItems(Array.isArray(allItems) ? allItems : []); setLowStockItems(Array.isArray(lowStock) ? lowStock : []) }
    catch { toast.error('Failed to load inventory') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchInventory() }, [fetchInventory])

  const filteredItems = useMemo(() => { if (activeTab === 'all') return items; return items.filter((item) => item.restockStatus === activeTab) }, [items, activeTab])

  const tabCounts = useMemo(() => ({
    all: items.length,
    requested: items.filter((i) => i.restockStatus === 'requested').length,
    approved: items.filter((i) => i.restockStatus === 'approved').length,
    delivered: items.filter((i) => i.restockStatus === 'delivered').length,
  }), [items])

  const handleApprove = async (item) => {
    try { setActionLoading(item._id); await inventoryService.approveRestock(item._id); toast.success(\`Restock approved for \${item.itemName}\`); fetchInventory() }
    catch { toast.error('Failed to approve restock') }
    finally { setActionLoading(null) }
  }

  const handleCompleteClick = (item) => { setCompleteItem(item); setCompleteQty(''); setCompleteDialogOpen(true) }

  const handleCompleteConfirm = async () => {
    const qty = Number(completeQty); if (!qty || qty <= 0) { toast.error('Enter a valid quantity'); return }
    try { setActionLoading(completeItem._id); await inventoryService.completeRestock(completeItem._id, qty); toast.success(\`Restock completed for \${completeItem.itemName}\`); setCompleteDialogOpen(false); fetchInventory() }
    catch { toast.error('Failed to complete restock') }
    finally { setActionLoading(null) }
  }

  const columns = [
    { key: 'itemName', label: 'Name' },
    { key: 'category', label: 'Category', render: (val) => capitalize(val) },
    { key: 'stock', label: 'Stock', render: (val, row) => <span className={cn(val < (row.lowStockThreshold || 10) && 'text-red-600 dark:text-red-400 font-semibold')}>{val} {row.unit || ''}</span> },
    { key: 'restockStatus', label: 'Restock Status', render: (val) => val ? <StatusBadge status={val} /> : <span className="text-slate-400">-</span> },
    { key: 'requestedBy', label: 'Requested By', render: (val) => val?.name || '-' },
    { key: 'lastRestocked', label: 'Last Restocked', render: (val) => val ? new Date(val).toLocaleDateString() : '-' },
    { key: '_id', label: 'Actions', sortable: false, render: (_, row) => (
      <div className="flex items-center gap-1">
        {row.restockStatus === 'requested' && <Button size="small" type="primary" onClick={() => handleApprove(row)} disabled={actionLoading === row._id} loading={actionLoading === row._id}>Approve</Button>}
        {row.restockStatus === 'approved' && <Button size="small" onClick={() => handleCompleteClick(row)} disabled={actionLoading === row._id} loading={actionLoading === row._id}>Complete</Button>}
      </div>
    )},
  ]

  if (loading) return <PageLoader />

  const tabItems = [
    { key: 'all', label: \`All (\${tabCounts.all})\` },
    { key: 'requested', label: \`Requested (\${tabCounts.requested})\` },
    { key: 'approved', label: \`Approved (\${tabCounts.approved})\` },
    { key: 'delivered', label: \`Delivered (\${tabCounts.delivered})\` },
  ]

  return (
    <PageTransition>
      <div className="space-y-6">
        <div><h1 className="text-2xl font-bold text-slate-800 dark:text-white">Inventory Approvals</h1><p className="text-slate-500 dark:text-slate-400 mt-1">Manage lab inventory restock requests</p></div>

        {lowStockItems.length > 0 && (
          <div className="glass-card border-red-300 dark:border-red-700 bg-red-50/50 dark:bg-red-900/20 p-4 flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
            <p className="text-sm font-medium text-red-800 dark:text-red-300">{lowStockItems.length} item{lowStockItems.length !== 1 ? 's are' : ' is'} below low stock threshold</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Total Items" value={items.length} icon={Package} />
          <StatsCard title="Pending Requests" value={tabCounts.requested} icon={Package} className={tabCounts.requested > 0 ? 'border-l-4 border-l-yellow-500' : ''} />
          <StatsCard title="Approved" value={tabCounts.approved} icon={Package} className={tabCounts.approved > 0 ? 'border-l-4 border-l-blue-500' : ''} />
          <StatsCard title="Low Stock" value={lowStockItems.length} icon={AlertTriangle} className={lowStockItems.length > 0 ? 'border-l-4 border-l-red-500' : ''} />
        </div>

        <Tabs items={tabItems} activeKey={activeTab} onChange={setActiveTab} />

        {filteredItems.length === 0 ? (
          <EmptyState icon={Package} title={activeTab === 'all' ? 'No inventory items' : \`No \${activeTab} items\`} description={activeTab === 'all' ? 'Inventory items will appear here.' : \`There are no items with "\${activeTab}" status.\`} />
        ) : (
          <DataTable columns={columns} data={filteredItems} searchPlaceholder="Search inventory..." />
        )}

        <Modal open={completeDialogOpen} onCancel={() => setCompleteDialogOpen(false)} title="Complete Restock" onOk={handleCompleteConfirm} confirmLoading={!!actionLoading} okText="Complete Restock">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">Enter the quantity received for {completeItem?.itemName}. Current stock: {completeItem?.stock} {completeItem?.unit || 'units'}.</p>
          <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Quantity Received</label><Input type="number" min="1" value={completeQty} onChange={(e) => setCompleteQty(e.target.value)} placeholder="Enter quantity" /></div>
        </Modal>
      </div>
    </PageTransition>
  )
}
`,

  // 6. EmergencyModePage.jsx
  'pages/admin/EmergencyModePage.jsx': `import { useState } from 'react'
import { AlertTriangle, ShieldAlert, ShieldOff, Info, Bed, Bell } from 'lucide-react'
import { Button, Alert } from 'antd'
import { motion } from 'framer-motion'
import PageTransition from '@/components/common/PageTransition'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { adminService } from '@/services/adminService'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function EmergencyModePage() {
  const [emergencyActive, setEmergencyActive] = useState(false)
  const [activateDialogOpen, setActivateDialogOpen] = useState(false)
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false)

  const handleActivate = async () => {
    try {
      const result = await adminService.activateEmergency()
      setEmergencyActive(true)
      toast.success(\`Emergency mode activated! \${result?.bedsReleased || 0} beds released.\`)
    } catch { toast.error('Failed to activate emergency mode'); throw new Error('Failed') }
  }

  const handleDeactivate = async () => {
    try { await adminService.deactivateEmergency(); setEmergencyActive(false); toast.success('Emergency mode deactivated') }
    catch { toast.error('Failed to deactivate emergency mode'); throw new Error('Failed') }
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Emergency Mode</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Emergency controls and alerts</p>
        </div>

        <motion.div
          className={cn(
            'glass-card border-2 p-8 flex flex-col items-center text-center gap-4',
            emergencyActive ? 'border-red-500 bg-red-50/50 dark:bg-red-900/20' : 'border-green-500 bg-green-50/50 dark:bg-green-900/20'
          )}
          animate={emergencyActive ? { boxShadow: ['0 0 0 0 rgba(239,68,68,0)', '0 0 30px 10px rgba(239,68,68,0.15)', '0 0 0 0 rgba(239,68,68,0)'] } : {}}
          transition={emergencyActive ? { duration: 2, repeat: Infinity } : {}}
        >
          <motion.div
            className={cn('rounded-full p-6', emergencyActive ? 'bg-red-100 dark:bg-red-900/40' : 'bg-green-100 dark:bg-green-900/40')}
            animate={emergencyActive ? { scale: [1, 1.1, 1] } : {}}
            transition={emergencyActive ? { duration: 2, repeat: Infinity } : {}}
          >
            {emergencyActive
              ? <ShieldAlert className="h-12 w-12 text-red-600 dark:text-red-400" />
              : <ShieldOff className="h-12 w-12 text-green-600 dark:text-green-400" />
            }
          </motion.div>
          <div>
            <h2 className={cn('text-2xl font-bold', emergencyActive ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400')}>
              {emergencyActive ? 'EMERGENCY MODE ACTIVE' : 'Normal Operations'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              {emergencyActive ? 'Emergency protocols are in effect. All maintenance beds have been released.' : 'Hospital is operating under normal conditions.'}
            </p>
          </div>

          {emergencyActive ? (
            <Button size="large" icon={<ShieldOff className="h-5 w-5" />} onClick={() => setDeactivateDialogOpen(true)}>
              Deactivate Emergency Mode
            </Button>
          ) : (
            <Button type="primary" danger size="large" icon={<ShieldAlert className="h-5 w-5" />} onClick={() => setActivateDialogOpen(true)}>
              Activate Emergency Mode
            </Button>
          )}
        </motion.div>

        {emergencyActive && (
          <Alert type="error" showIcon icon={<AlertTriangle className="h-4 w-4" />}
            message="Emergency Mode Active"
            description="All maintenance beds in the Emergency ward have been released as available. All doctors and lab technicians have been notified. Urgent tests will be prioritized."
          />
        )}

        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
            <Info className="h-5 w-5 text-blue-600" /> What Emergency Mode Does
          </h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Bed className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
              <div><p className="font-medium text-slate-800 dark:text-white">Releases Maintenance Beds</p><p className="text-sm text-slate-500 dark:text-slate-400">All beds in the Emergency ward that are under maintenance will become available immediately.</p></div>
            </div>
            <div className="flex items-start gap-3">
              <Bell className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
              <div><p className="font-medium text-slate-800 dark:text-white">Broadcasts Alerts</p><p className="text-sm text-slate-500 dark:text-slate-400">All doctors are notified to report to their stations. Lab technicians are alerted to prioritize urgent tests.</p></div>
            </div>
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
              <div><p className="font-medium text-slate-800 dark:text-white">Use with Caution</p><p className="text-sm text-slate-500 dark:text-slate-400">Emergency mode should only be activated during genuine emergencies. Deactivation resumes normal operations.</p></div>
            </div>
          </div>
        </div>

        <ConfirmDialog open={activateDialogOpen} onOpenChange={setActivateDialogOpen} title="Activate Emergency Mode" description="This will release all maintenance emergency beds and notify all staff immediately. This action should only be used during genuine emergencies. Continue?" confirmText="Activate Emergency" variant="destructive" onConfirm={handleActivate} />
        <ConfirmDialog open={deactivateDialogOpen} onOpenChange={setDeactivateDialogOpen} title="Deactivate Emergency Mode" description="This will end emergency mode and notify staff to resume normal operations." confirmText="Deactivate" variant="default" onConfirm={handleDeactivate} />
      </div>
    </PageTransition>
  )
}
`,
};

// Write all files
let written = 0;
for (const [relPath, content] of Object.entries(files)) {
  const fullPath = path.join(base, relPath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(fullPath, content, 'utf8');
  written++;
  console.log(`[${written}/${Object.keys(files).length}] ${relPath}`);
}

console.log(`\nDone! Wrote ${written} admin page files.`);
