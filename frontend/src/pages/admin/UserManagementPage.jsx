import { useState, useEffect, useCallback } from 'react'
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
      toast.success(`User ${userToToggle.isActive ? 'deactivated' : 'activated'}`)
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
          title={`${userToToggle?.isActive ? 'Deactivate' : 'Activate'} User`}
          description={`Are you sure you want to ${userToToggle?.isActive ? 'deactivate' : 'activate'} ${userToToggle?.name}? ${userToToggle?.isActive ? 'They will no longer be able to access the system.' : 'They will regain access to the system.'}`}
          confirmText={userToToggle?.isActive ? 'Deactivate' : 'Activate'}
          variant={userToToggle?.isActive ? 'destructive' : 'default'}
          onConfirm={handleToggleConfirm}
        />
      </div>
    </PageTransition>
  )
}
