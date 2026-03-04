import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import {
  ClipboardList,
  FlaskConical,
  Pill,
  Eye,
  Loader2,
  ChevronLeft,
  ChevronRight,
  CalendarPlus,
} from 'lucide-react'
import { Button, Input, Select, Tag, Table as AntTable, Modal } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { appointmentService } from '@/services/appointmentService'
import toast from 'react-hot-toast'

const { TextArea } = Input

export default function OPDQueuePage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [appointments, setAppointments] = useState([])
  const [actionLoading, setActionLoading] = useState(null)
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const limit = 10

  // Follow-up modal
  const [followUpModalOpen, setFollowUpModalOpen] = useState(false)
  const [followUpAppt, setFollowUpAppt] = useState(null)
  const [followUpDate, setFollowUpDate] = useState('')
  const [followUpNotes, setFollowUpNotes] = useState('')
  const [followUpLoading, setFollowUpLoading] = useState(false)

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true)
      const params = { date, page, limit }
      if (status !== 'all') {
        params.status = status
      }
      const data = await appointmentService.getDoctorAppointments(params)
      setAppointments(data.appointments || data || [])
      setTotalPages(data.pages || 1)
    } catch (error) {
      toast.error('Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }, [date, status, page])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  useEffect(() => {
    setPage(1)
  }, [date, status])

  const handleConfirm = async (id) => {
    try {
      setActionLoading(id)
      await appointmentService.confirm(id)
      toast.success('Appointment confirmed')
      fetchAppointments()
    } catch (error) {
      toast.error('Failed to confirm appointment')
    } finally {
      setActionLoading(null)
    }
  }

  const handleComplete = async (id) => {
    try {
      setActionLoading(id)
      await appointmentService.complete(id)
      toast.success('Appointment marked as completed')
      fetchAppointments()
    } catch (error) {
      toast.error('Failed to complete appointment')
    } finally {
      setActionLoading(null)
    }
  }

  const handleOpenFollowUp = (appointment) => {
    setFollowUpAppt(appointment)
    setFollowUpDate('')
    setFollowUpNotes('')
    setFollowUpModalOpen(true)
  }

  const handleScheduleFollowUp = async () => {
    if (!followUpDate) {
      toast.error('Please select a follow-up date')
      return
    }
    try {
      setFollowUpLoading(true)
      await appointmentService.followUp(followUpAppt._id, {
        date: followUpDate,
        notes: followUpNotes || undefined,
      })
      toast.success('Follow-up appointment scheduled')
      setFollowUpModalOpen(false)
      fetchAppointments()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to schedule follow-up')
    } finally {
      setFollowUpLoading(false)
    }
  }

  if (loading && appointments.length === 0) {
    return <PageLoader />
  }

  const columns = [
    {
      title: 'Token',
      dataIndex: 'tokenNumber',
      key: 'token',
      width: 80,
      render: (val) => <span className="font-bold text-blue-600 dark:text-blue-400">{val || '-'}</span>,
    },
    {
      title: 'Patient',
      key: 'patient',
      render: (_, record) => (
        <span
          className="font-medium cursor-pointer hover:underline text-slate-800 dark:text-slate-200"
          onClick={() => navigate(`/doctor/patient/${record.patient?._id}`)}
        >
          {record.patient?.userId?.name || 'Unknown Patient'}
        </span>
      ),
    },
    {
      title: 'Time Slot',
      key: 'timeSlot',
      render: (_, record) =>
        record.timeSlot ? `${record.timeSlot.start} - ${record.timeSlot.end}` : '-',
    },
    {
      title: 'Type',
      key: 'type',
      render: (_, record) => (
        <Tag>{record.type === 'walk-in' || record.type === 'offline' ? 'Offline' : 'Online'}</Tag>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => <StatusBadge status={record.status} />,
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, record) => (
        <div className="flex items-center justify-end gap-1">
          {record.status === 'pending' && (
            <Button
              size="small"
              type="primary"
              onClick={() => handleConfirm(record._id)}
              disabled={actionLoading === record._id}
              loading={actionLoading === record._id}
            >
              Confirm
            </Button>
          )}
          {record.status === 'confirmed' && (
            <Button
              size="small"
              type="primary"
              onClick={() => handleComplete(record._id)}
              disabled={actionLoading === record._id}
              loading={actionLoading === record._id}
            >
              Complete
            </Button>
          )}
          {record.status === 'completed' && (
            <Button
              size="small"
              icon={<CalendarPlus className="h-4 w-4" />}
              title="Schedule Follow-up"
              onClick={() => handleOpenFollowUp(record)}
            >
              Follow-up
            </Button>
          )}
          <Button
            size="small"
            icon={<Eye className="h-4 w-4" />}
            title="View History"
            onClick={() => navigate(`/doctor/patient/${record.patient?._id}`)}
          />
          <Button
            size="small"
            icon={<Pill className="h-4 w-4" />}
            title="Prescribe"
            onClick={() => navigate(`/doctor/prescribe/${record._id}`)}
          />
          <Button
            size="small"
            icon={<FlaskConical className="h-4 w-4" />}
            title="Lab Test"
            onClick={() => navigate(`/doctor/lab-request/${record._id}`)}
          />
        </div>
      ),
    },
  ]

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">OPD Queue</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage patient queue</p>
        </div>

        {/* Filters */}
        <div className="glass-card p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full sm:w-[180px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Status</label>
              <Select
                value={status}
                onChange={setStatus}
                className="w-full sm:w-[180px]"
                options={[
                  { value: 'all', label: 'All Statuses' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'confirmed', label: 'Confirmed' },
                  { value: 'completed', label: 'Completed' },
                  { value: 'cancelled', label: 'Cancelled' },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Appointments Table */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Appointments</h2>
            {!loading && (
              <span className="text-sm text-slate-500 dark:text-slate-400">
                ({Array.isArray(appointments) ? appointments.length : 0} records)
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : !Array.isArray(appointments) || appointments.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No appointments found"
              description="There are no appointments matching your filters."
              className="py-8"
            />
          ) : (
            <>
              <AntTable
                columns={columns}
                dataSource={appointments}
                rowKey="_id"
                pagination={false}
                scroll={{ x: 700 }}
                size="middle"
              />

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-700 pt-4 mt-4">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Page {page} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      size="small"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                      icon={<ChevronLeft className="h-4 w-4" />}
                    >
                      Previous
                    </Button>
                    <Button
                      size="small"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                    >
                      Next
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Follow-up Modal */}
        <Modal
          open={followUpModalOpen}
          onCancel={() => setFollowUpModalOpen(false)}
          title={null}
          footer={null}
          centered
          width={460}
          destroyOnClose
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center">
                <CalendarPlus className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Schedule Follow-up</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {followUpAppt?.patient?.userId?.name || 'Patient'}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Follow-up Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Notes <span className="text-slate-400">(optional)</span>
                </label>
                <TextArea
                  value={followUpNotes}
                  onChange={(e) => setFollowUpNotes(e.target.value)}
                  rows={2}
                  placeholder="e.g., Check blood pressure, review lab results..."
                  maxLength={300}
                  showCount
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setFollowUpModalOpen(false)}>Cancel</Button>
              <Button
                type="primary"
                loading={followUpLoading}
                disabled={!followUpDate}
                onClick={handleScheduleFollowUp}
              >
                Schedule Follow-up
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </PageTransition>
  )
}
