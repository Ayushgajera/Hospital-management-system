const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, 'src');

const files = {
  // 1. OPDQueuePage.jsx
  'pages/doctor/OPDQueuePage.jsx': `import { useState, useEffect, useCallback } from 'react'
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
} from 'lucide-react'
import { Button, Input, Select, Tag, Table as AntTable } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { appointmentService } from '@/services/appointmentService'
import toast from 'react-hot-toast'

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
          onClick={() => navigate(\`/doctor/patient/\${record.patient?._id}\`)}
        >
          {record.patient?.userId?.name || 'Unknown Patient'}
        </span>
      ),
    },
    {
      title: 'Time Slot',
      key: 'timeSlot',
      render: (_, record) =>
        record.timeSlot ? \`\${record.timeSlot.start} - \${record.timeSlot.end}\` : '-',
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
          <Button
            size="small"
            icon={<Eye className="h-4 w-4" />}
            title="View History"
            onClick={() => navigate(\`/doctor/patient/\${record.patient?._id}\`)}
          />
          <Button
            size="small"
            icon={<Pill className="h-4 w-4" />}
            title="Prescribe"
            onClick={() => navigate(\`/doctor/prescribe/\${record._id}\`)}
          />
          <Button
            size="small"
            icon={<FlaskConical className="h-4 w-4" />}
            title="Lab Test"
            onClick={() => navigate(\`/doctor/lab-request/\${record._id}\`)}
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
      </div>
    </PageTransition>
  )
}
`,

  // 2. PatientHistoryPage.jsx
  'pages/doctor/PatientHistoryPage.jsx': `import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import {
  User,
  CalendarDays,
  Pill,
  FlaskConical,
  Droplets,
  AlertTriangle,
  Heart,
  ArrowLeft,
} from 'lucide-react'
import { Button, Tabs, Tag } from 'antd'
import { motion } from 'framer-motion'
import PageTransition from '@/components/common/PageTransition'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { cardHover } from '@/config/motionVariants'
import { doctorService } from '@/services/doctorService'
import toast from 'react-hot-toast'

export default function PatientHistoryPage() {
  const { patientId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [history, setHistory] = useState(null)

  useEffect(() => {
    fetchHistory()
  }, [patientId])

  const fetchHistory = async () => {
    try {
      setLoading(true)
      const data = await doctorService.getPatientHistory(patientId)
      setHistory(data)
    } catch {
      toast.error('Failed to load patient history')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <PageLoader />

  if (!history) {
    return (
      <EmptyState
        icon={User}
        title="Unable to load patient history"
        description="Something went wrong while fetching the patient's medical history."
        action={<Button onClick={fetchHistory}>Try Again</Button>}
      />
    )
  }

  const { patient, appointments = [], prescriptions = [], labReports = [] } = history

  const tabItems = [
    {
      key: 'appointments',
      label: \`Appointments (\${appointments.length})\`,
      children: (
        <div className="space-y-3 mt-4">
          {appointments.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No appointments" description="No appointment records found." className="py-8" />
          ) : (
            <AnimatedList>
              {appointments.map((apt) => (
                <AnimatedListItem key={apt._id}>
                  <motion.div className="glass-card p-4" variants={cardHover} whileHover="hover">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-medium text-slate-800 dark:text-white">
                          {apt.date ? format(new Date(apt.date), 'MMM dd, yyyy') : 'Unknown date'}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {apt.timeSlot ? \`\${apt.timeSlot.start} - \${apt.timeSlot.end}\` : 'No time slot'} &middot; {apt.type || 'offline'}
                        </p>
                        {apt.reason && <p className="text-sm mt-1 text-slate-700 dark:text-slate-300">{apt.reason}</p>}
                        {apt.notes && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Notes: {apt.notes}</p>}
                      </div>
                      <StatusBadge status={apt.status} />
                    </div>
                  </motion.div>
                </AnimatedListItem>
              ))}
            </AnimatedList>
          )}
        </div>
      ),
    },
    {
      key: 'prescriptions',
      label: \`Prescriptions (\${prescriptions.length})\`,
      children: (
        <div className="space-y-3 mt-4">
          {prescriptions.length === 0 ? (
            <EmptyState icon={Pill} title="No prescriptions" description="No prescription records found." className="py-8" />
          ) : (
            <AnimatedList>
              {prescriptions.map((rx) => (
                <AnimatedListItem key={rx._id}>
                  <div className="glass-card p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-slate-800 dark:text-white">{rx.diagnosis || 'No diagnosis'}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {rx.createdAt ? format(new Date(rx.createdAt), 'MMM dd, yyyy') : ''}
                      </p>
                    </div>
                    {rx.medicines?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {rx.medicines.map((m, i) => (
                          <Tag key={i}>{m.medicine?.name || 'Medicine'} - {m.dosage}</Tag>
                        ))}
                      </div>
                    )}
                    {rx.additionalNotes && <p className="text-sm text-slate-500 dark:text-slate-400">{rx.additionalNotes}</p>}
                  </div>
                </AnimatedListItem>
              ))}
            </AnimatedList>
          )}
        </div>
      ),
    },
    {
      key: 'labReports',
      label: \`Lab Reports (\${labReports.length})\`,
      children: (
        <div className="space-y-3 mt-4">
          {labReports.length === 0 ? (
            <EmptyState icon={FlaskConical} title="No lab reports" description="No lab report records found." className="py-8" />
          ) : (
            <AnimatedList>
              {labReports.map((report) => (
                <AnimatedListItem key={report._id}>
                  <div className="glass-card p-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-medium text-slate-800 dark:text-white">{report.testName}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {report.testCategory || 'General'} &middot;{' '}
                          {report.createdAt ? format(new Date(report.createdAt), 'MMM dd, yyyy') : ''}
                        </p>
                        {report.results && <p className="text-sm mt-1 text-slate-700 dark:text-slate-300">Results: {report.results}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <Tag color={report.priority === 'critical' ? 'red' : report.priority === 'urgent' ? 'orange' : 'green'}>
                          {report.priority || 'normal'}
                        </Tag>
                        <StatusBadge status={report.status} />
                      </div>
                    </div>
                  </div>
                </AnimatedListItem>
              ))}
            </AnimatedList>
          )}
        </div>
      ),
    },
  ]

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button icon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(-1)} />
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Patient History</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Complete medical history</p>
          </div>
        </div>

        {/* Patient Info */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
            <User className="h-5 w-5 text-blue-600" />
            Patient Information
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Name</p>
              <p className="font-medium text-slate-800 dark:text-white">{patient?.userId?.name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Gender / Age</p>
              <p className="font-medium text-slate-800 dark:text-white">
                {patient?.gender || 'N/A'}
                {patient?.dateOfBirth &&
                  \` / \${Math.floor((Date.now() - new Date(patient.dateOfBirth)) / 31557600000)} yrs\`}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <Droplets className="h-4 w-4 text-red-500 mt-0.5" />
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Blood Group</p>
                <p className="font-medium text-slate-800 dark:text-white">{patient?.bloodGroup || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5" />
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Allergies</p>
                <p className="font-medium text-slate-800 dark:text-white">
                  {patient?.allergies?.length > 0 ? patient.allergies.join(', ') : 'None'}
                </p>
              </div>
            </div>
          </div>
          {patient?.existingConditions?.length > 0 && (
            <div className="mt-4 flex items-start gap-2">
              <Heart className="h-4 w-4 text-pink-500 mt-0.5" />
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Existing Conditions</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {patient.existingConditions.map((cond, i) => (
                    <Tag key={i}>{cond}</Tag>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* History Tabs */}
        <Tabs items={tabItems} defaultActiveKey="appointments" />
      </div>
    </PageTransition>
  )
}
`,

  // 3. CreatePrescriptionPage.jsx
  'pages/doctor/CreatePrescriptionPage.jsx': `import { useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Pill, Search, X, Loader2, Save } from 'lucide-react'
import { Button, Input, Tag } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { prescriptionService } from '@/services/prescriptionService'
import { medicineService } from '@/services/medicineService'
import toast from 'react-hot-toast'

const { TextArea } = Input

export default function CreatePrescriptionPage() {
  const { appointmentId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)

  const [form, setForm] = useState({
    diagnosis: '',
    medicines: [],
    additionalNotes: '',
    followUpDate: '',
  })

  const debounceSearch = useCallback(
    (() => {
      let timer = null
      return (query) => {
        clearTimeout(timer)
        timer = setTimeout(async () => {
          if (!query.trim()) {
            setSearchResults([])
            setShowDropdown(false)
            return
          }
          try {
            setSearching(true)
            const results = await medicineService.search(query)
            setSearchResults(Array.isArray(results) ? results : [])
            setShowDropdown(true)
          } catch {
            setSearchResults([])
          } finally {
            setSearching(false)
          }
        }, 300)
      }
    })(),
    []
  )

  const handleSearchChange = (value) => {
    setSearchQuery(value)
    debounceSearch(value)
  }

  const handleAddMedicine = (medicine) => {
    const exists = form.medicines.find((m) => m.medicine === medicine._id)
    if (exists) {
      toast.error('Medicine already added')
      return
    }
    setForm((prev) => ({
      ...prev,
      medicines: [
        ...prev.medicines,
        { medicine: medicine._id, name: medicine.name, dosage: '', frequency: '', duration: '' },
      ],
    }))
    setSearchQuery('')
    setShowDropdown(false)
    setSearchResults([])
  }

  const handleRemoveMedicine = (index) => {
    setForm((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((_, i) => i !== index),
    }))
  }

  const handleMedicineFieldChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      medicines: prev.medicines.map((m, i) =>
        i === index ? { ...m, [field]: value } : m
      ),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.diagnosis.trim()) { toast.error('Please enter a diagnosis'); return }
    if (form.medicines.length === 0) { toast.error('Please add at least one medicine'); return }
    const incomplete = form.medicines.some((m) => !m.dosage.trim() || !m.frequency.trim() || !m.duration.trim())
    if (incomplete) { toast.error('Please fill in dosage, frequency, and duration for all medicines'); return }

    try {
      setLoading(true)
      await prescriptionService.create({
        appointmentId,
        diagnosis: form.diagnosis,
        medicines: form.medicines.map((m) => ({
          medicine: m.medicine, dosage: m.dosage, frequency: m.frequency, duration: m.duration,
        })),
        additionalNotes: form.additionalNotes,
        followUpDate: form.followUpDate || undefined,
      })
      toast.success('Prescription created successfully')
      navigate('/doctor/opd')
    } catch {
      toast.error('Failed to create prescription')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Create Prescription</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Write a prescription for this patient</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Diagnosis */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Diagnosis</h2>
            <TextArea
              rows={3}
              placeholder="Enter diagnosis..."
              value={form.diagnosis}
              onChange={(e) => setForm((prev) => ({ ...prev, diagnosis: e.target.value }))}
            />
          </div>

          {/* Medicines */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
              <Pill className="h-5 w-5 text-blue-600" />
              Medicines
            </h2>
            <div className="space-y-4">
              {/* Medicine Search */}
              <div className="relative">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Search Medicine</label>
                <div className="relative mt-1.5">
                  <Input
                    prefix={<Search className="h-4 w-4 text-slate-400" />}
                    suffix={searching ? <Loader2 className="h-4 w-4 animate-spin text-slate-400" /> : null}
                    placeholder="Type medicine name to search..."
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                    onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                  />
                </div>

                {showDropdown && searchResults.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full rounded-xl glass-card shadow-lg max-h-48 overflow-y-auto">
                    {searchResults.map((med) => (
                      <button
                        key={med._id}
                        type="button"
                        className="flex w-full items-center justify-between px-4 py-2 text-sm hover:bg-blue-50 dark:hover:bg-slate-700/50 text-slate-800 dark:text-slate-200"
                        onClick={() => handleAddMedicine(med)}
                      >
                        <span className="font-medium">{med.name}</span>
                        <span className="text-slate-500 dark:text-slate-400 text-xs">
                          {med.genericName || med.category}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Added Medicines */}
              {form.medicines.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">
                  No medicines added. Search and add medicines above.
                </p>
              ) : (
                <div className="space-y-3">
                  {form.medicines.map((med, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 bg-white/30 dark:bg-slate-800/30">
                      <div className="flex items-center justify-between">
                        <Tag color="blue">{med.name}</Tag>
                        <Button
                          type="text"
                          size="small"
                          icon={<X className="h-4 w-4" />}
                          onClick={() => handleRemoveMedicine(index)}
                          danger
                        />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="space-y-1">
                          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Dosage *</label>
                          <Input
                            placeholder="e.g. 500mg"
                            value={med.dosage}
                            onChange={(e) => handleMedicineFieldChange(index, 'dosage', e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Frequency *</label>
                          <Input
                            placeholder="e.g. Twice daily"
                            value={med.frequency}
                            onChange={(e) => handleMedicineFieldChange(index, 'frequency', e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Duration *</label>
                          <Input
                            placeholder="e.g. 7 days"
                            value={med.duration}
                            onChange={(e) => handleMedicineFieldChange(index, 'duration', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Additional Notes & Follow-up */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Additional Details</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Additional Notes</label>
                <TextArea
                  rows={3}
                  placeholder="Any additional instructions or notes..."
                  value={form.additionalNotes}
                  onChange={(e) => setForm((prev) => ({ ...prev, additionalNotes: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Follow-up Date (optional)</label>
                <input
                  type="date"
                  value={form.followUpDate}
                  onChange={(e) => setForm((prev) => ({ ...prev, followUpDate: e.target.value }))}
                  className="w-full sm:w-[200px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button type="primary" htmlType="submit" disabled={loading} loading={loading} icon={<Save className="h-4 w-4" />}>
              Create Prescription
            </Button>
            <Button onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </form>
      </div>
    </PageTransition>
  )
}
`,

  // 4. RequestLabTestPage.jsx
  'pages/doctor/RequestLabTestPage.jsx': `import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FlaskConical, Loader2, User, Calendar } from 'lucide-react'
import { Button, Input, Select } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { labReportService } from '@/services/labReportService'
import { appointmentService } from '@/services/appointmentService'
import { PageLoader } from '@/components/common/PageLoader'
import toast from 'react-hot-toast'

const TEST_CATEGORIES = [
  'Hematology', 'Biochemistry', 'Microbiology', 'Radiology',
  'Pathology', 'Immunology', 'Urinalysis',
]

const PRIORITIES = [
  { value: 'normal', label: 'Normal', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
  { value: 'urgent', label: 'Urgent', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' },
  { value: 'critical', label: 'Critical', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
]

export default function RequestLabTestPage() {
  const { appointmentId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [fetchingAppointment, setFetchingAppointment] = useState(true)
  const [appointment, setAppointment] = useState(null)
  const [form, setForm] = useState({
    testName: '',
    testCategory: '',
    priority: 'normal',
  })

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const data = await appointmentService.getById(appointmentId)
        setAppointment(data)
      } catch {
        toast.error('Failed to load appointment details')
      } finally {
        setFetchingAppointment(false)
      }
    }
    if (appointmentId) fetchAppointment()
    else setFetchingAppointment(false)
  }, [appointmentId])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.testName.trim() || !form.testCategory) {
      toast.error('Please fill in all required fields')
      return
    }
    try {
      setLoading(true)
      await labReportService.requestTest({
        appointmentId,
        patientId: appointment?.patient?._id,
        testName: form.testName,
        testCategory: form.testCategory,
        priority: form.priority,
      })
      toast.success('Lab test requested successfully')
      navigate('/doctor/opd')
    } catch {
      toast.error('Failed to request lab test')
    } finally {
      setLoading(false)
    }
  }

  if (fetchingAppointment) return <PageLoader />

  const patientName = appointment?.patient?.userId?.name
  const appointmentDate = appointment?.date ? new Date(appointment.date).toLocaleDateString() : null

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Request Lab Test</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Order a lab test for this patient</p>
        </div>

        {appointment && (
          <div className="glass-card p-4 flex flex-wrap gap-4">
            {patientName && (
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-slate-400" />
                <span className="font-medium text-slate-800 dark:text-white">{patientName}</span>
              </div>
            )}
            {appointmentDate && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span className="text-slate-600 dark:text-slate-300">{appointmentDate}</span>
              </div>
            )}
            {appointment.reason && (
              <div className="text-sm text-slate-500 dark:text-slate-400">
                Reason: {appointment.reason}
              </div>
            )}
          </div>
        )}

        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
            <FlaskConical className="h-5 w-5 text-blue-600" />
            Lab Test Details
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Test Name *</label>
              <Input
                placeholder="e.g. Complete Blood Count, Liver Function Test"
                value={form.testName}
                onChange={(e) => handleChange('testName', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Test Category *</label>
              <Select
                value={form.testCategory || undefined}
                onChange={(v) => handleChange('testCategory', v)}
                placeholder="Select category"
                className="w-full"
                options={TEST_CATEGORIES.map((cat) => ({ value: cat.toLowerCase(), label: cat }))}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Priority *</label>
              <div className="flex gap-3">
                {PRIORITIES.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => handleChange('priority', p.value)}
                    className={\`rounded-lg border-2 px-4 py-2 text-sm font-medium transition-all \${
                      form.priority === p.value
                        ? \`\${p.color} border-current ring-2 ring-current/20\`
                        : 'border-transparent bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }\`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="primary" htmlType="submit" disabled={loading} loading={loading} icon={<FlaskConical className="h-4 w-4" />}>
                Request Lab Test
              </Button>
              <Button onClick={() => navigate(-1)}>Cancel</Button>
            </div>
          </form>
        </div>
      </div>
    </PageTransition>
  )
}
`,

  // 5. WalkInPatientPage.jsx
  'pages/doctor/WalkInPatientPage.jsx': `import { useState } from 'react'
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
`,

  // 6. ManageSlotsPage.jsx
  'pages/doctor/ManageSlotsPage.jsx': `import { useState, useEffect, useCallback } from 'react'
import { Clock, Plus, X, Save, Loader2, CalendarDays, RefreshCw } from 'lucide-react'
import { Button, Tag } from 'antd'
import { motion } from 'framer-motion'
import PageTransition from '@/components/common/PageTransition'
import { PageLoader } from '@/components/common/PageLoader'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { cardHover } from '@/config/motionVariants'
import { doctorService } from '@/services/doctorService'
import toast from 'react-hot-toast'

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function initGrouped(availableSlots = []) {
  const grouped = {}
  DAYS_OF_WEEK.forEach((day) => { grouped[day] = [] })
  availableSlots.forEach((slot) => {
    if (grouped[slot.day]) {
      grouped[slot.day].push({ startTime: slot.startTime, endTime: slot.endTime })
    }
  })
  DAYS_OF_WEEK.forEach((day) => {
    grouped[day].sort((a, b) => a.startTime.localeCompare(b.startTime))
  })
  return grouped
}

export default function ManageSlotsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [slots, setSlots] = useState(() => initGrouped())
  const [newSlot, setNewSlot] = useState({})
  const [hasChanges, setHasChanges] = useState(false)
  const [fetchError, setFetchError] = useState(false)

  const fetchSlots = useCallback(async () => {
    try {
      setLoading(true)
      setFetchError(false)
      const profile = await doctorService.getProfile()
      const availableSlots = profile?.availableSlots || []
      setSlots(initGrouped(availableSlots))
      setHasChanges(false)
    } catch (error) {
      setFetchError(true)
      toast.error(error?.response?.data?.message || 'Failed to load slots.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchSlots() }, [fetchSlots])

  const handleAddSlot = (day) => {
    const start = newSlot[day]?.startTime
    const end = newSlot[day]?.endTime
    if (!start || !end) { toast.error('Please select both start and end time'); return }
    if (start >= end) { toast.error('Start time must be before end time'); return }
    if (slots[day]?.some((s) => s.startTime === start && s.endTime === end)) { toast.error('This time slot already exists for ' + day); return }
    if (slots[day]?.some((s) => start < s.endTime && end > s.startTime)) { toast.error('This slot overlaps with an existing slot on ' + day); return }

    setSlots((prev) => {
      const updated = [...prev[day], { startTime: start, endTime: end }]
      updated.sort((a, b) => a.startTime.localeCompare(b.startTime))
      return { ...prev, [day]: updated }
    })
    setNewSlot((prev) => ({ ...prev, [day]: { startTime: '', endTime: '' } }))
    setHasChanges(true)
  }

  const handleRemoveSlot = (day, index) => {
    setSlots((prev) => ({ ...prev, [day]: prev[day].filter((_, i) => i !== index) }))
    setHasChanges(true)
  }

  const handleNewSlotChange = (day, field, value) => {
    setNewSlot((prev) => ({ ...prev, [day]: { ...prev[day], [field]: value } }))
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const allSlots = []
      DAYS_OF_WEEK.forEach((day) => {
        slots[day]?.forEach((slot) => { allSlots.push({ day, startTime: slot.startTime, endTime: slot.endTime }) })
      })
      await doctorService.updateSlots(allSlots)
      toast.success('Slots saved successfully')
      const profile = await doctorService.getProfile()
      setSlots(initGrouped(profile?.availableSlots || []))
      setHasChanges(false)
      setFetchError(false)
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to save slots.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />

  const totalSlots = DAYS_OF_WEEK.reduce((sum, day) => sum + (slots[day]?.length || 0), 0)

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Manage Slots</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Configure your appointment time slots for each day</p>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && <Tag color="orange">Unsaved changes</Tag>}
            <Button icon={<RefreshCw className="h-4 w-4" />} onClick={fetchSlots} disabled={loading || saving} />
            <Button type="primary" onClick={handleSave} disabled={saving} loading={saving} icon={<Save className="h-4 w-4" />}>
              Save All Slots
            </Button>
          </div>
        </div>

        {fetchError && (
          <div className="rounded-xl border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/50 p-3 text-sm text-orange-800 dark:text-orange-200">
            Could not load existing slots from server. You can still add slots and save.
          </div>
        )}

        <p className="text-sm text-slate-500 dark:text-slate-400">
          {totalSlots} total slot{totalSlots !== 1 ? 's' : ''} configured across all days.
        </p>

        {/* Day Cards */}
        <AnimatedList className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {DAYS_OF_WEEK.map((day) => (
            <AnimatedListItem key={day}>
              <motion.div className="glass-card p-5" variants={cardHover} whileHover="hover">
                <div className="flex items-center gap-2 mb-3">
                  <CalendarDays className="h-4 w-4 text-blue-600" />
                  <h3 className="text-base font-semibold text-slate-800 dark:text-white">{day}</h3>
                  <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">
                    {slots[day]?.length || 0} slot{slots[day]?.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {/* Existing Slots */}
                {slots[day]?.length > 0 ? (
                  <div className="space-y-2 mb-3">
                    {slots[day].map((slot, index) => (
                      <div
                        key={\`\${slot.startTime}-\${slot.endTime}\`}
                        className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 px-3 py-2"
                      >
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span className="font-medium text-slate-800 dark:text-slate-200">{slot.startTime}</span>
                          <span className="text-slate-400">-</span>
                          <span className="font-medium text-slate-800 dark:text-slate-200">{slot.endTime}</span>
                        </div>
                        <Button type="text" size="small" icon={<X className="h-3.5 w-3.5" />} onClick={() => handleRemoveSlot(day, index)} disabled={saving} danger />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-2 mb-3">No slots configured</p>
                )}

                {/* Add Slot Form */}
                <div className="flex items-end gap-2 border-t border-slate-200 dark:border-slate-700 pt-3">
                  <div className="flex-1 space-y-1">
                    <label className="text-xs text-slate-500 dark:text-slate-400">Start</label>
                    <input
                      type="time"
                      value={newSlot[day]?.startTime || ''}
                      onChange={(e) => handleNewSlotChange(day, 'startTime', e.target.value)}
                      className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 px-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <label className="text-xs text-slate-500 dark:text-slate-400">End</label>
                    <input
                      type="time"
                      value={newSlot[day]?.endTime || ''}
                      onChange={(e) => handleNewSlotChange(day, 'endTime', e.target.value)}
                      className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 px-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    />
                  </div>
                  <Button size="small" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => handleAddSlot(day)} disabled={saving} className="h-9" />
                </div>
              </motion.div>
            </AnimatedListItem>
          ))}
        </AnimatedList>
      </div>
    </PageTransition>
  )
}
`,

  // 7. ProfilePage.jsx (Doctor)
  'pages/doctor/ProfilePage.jsx': `import { useState, useEffect } from 'react'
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
              <p className="font-medium text-slate-800 dark:text-white">{profile.experience ? \`\${profile.experience} years\` : 'N/A'}</p>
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
`,

  // 8. VideoConsultPage.jsx (Doctor)
  'pages/doctor/VideoConsultPage.jsx': `import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Video, ArrowLeft, Phone } from 'lucide-react'
import { Button, Tag } from 'antd'
import PageTransition from '@/components/common/PageTransition'
import { PageLoader } from '@/components/common/PageLoader'
import { VideoCall } from '@/components/video/VideoCall'
import { IncomingCallDialog } from '@/components/video/IncomingCallDialog'
import { useWebRTC } from '@/hooks/useWebRTC'
import { appointmentService } from '@/services/appointmentService'
import toast from 'react-hot-toast'

export default function DoctorVideoConsultPage() {
  const { appointmentId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [appointment, setAppointment] = useState(null)

  const {
    localStream, remoteStream, callState, incomingCall,
    isAudioMuted, isVideoMuted, startCall, acceptCall,
    rejectCall, endCall, toggleAudio, toggleVideo, setPendingIncomingCall,
  } = useWebRTC()

  useEffect(() => { fetchAppointment() }, [appointmentId])

  useEffect(() => {
    try {
      const pending = sessionStorage.getItem('pendingCall')
      if (pending) {
        sessionStorage.removeItem('pendingCall')
        const callData = JSON.parse(pending)
        if (callData.appointmentId === appointmentId) {
          setPendingIncomingCall(callData)
        }
      }
    } catch { /* ignore */ }
  }, [appointmentId, setPendingIncomingCall])

  const fetchAppointment = async () => {
    try {
      setLoading(true)
      const data = await appointmentService.getDoctorAppointments({ page: 1, limit: 100 })
      const apts = data.appointments || data || []
      setAppointment(apts.find((a) => a._id === appointmentId) || null)
    } catch {
      toast.error('Failed to load appointment details')
    } finally {
      setLoading(false)
    }
  }

  const handleStartCall = () => {
    if (!appointment) return
    const patientUserId = appointment.patient?.userId?._id || appointment.patient?.userId
    if (!patientUserId) { toast.error('Unable to find patient for this call'); return }
    startCall(patientUserId, appointmentId)
  }

  const handleEndCall = () => {
    endCall()
    toast.success('Call ended')
  }

  if (loading) return <PageLoader />

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button icon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(-1)} />
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Video Consultation</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              {appointment ? \`Patient: \${appointment.patient?.userId?.name || 'Unknown'}\` : \`Appointment: \${appointmentId}\`}
            </p>
          </div>
          {callState === 'connected' && <Tag color="green" className="ml-auto">Connected</Tag>}
          {callState === 'calling' && <Tag className="ml-auto animate-pulse">Calling...</Tag>}
        </div>

        <IncomingCallDialog
          callerName={incomingCall?.from || 'Patient'}
          appointmentId={appointmentId}
          onAccept={acceptCall}
          onReject={rejectCall}
          open={callState === 'incoming'}
        />

        {callState === 'connected' || callState === 'calling' ? (
          <VideoCall
            localStream={localStream}
            remoteStream={remoteStream}
            callState={callState}
            onEndCall={handleEndCall}
            isAudioMuted={isAudioMuted}
            isVideoMuted={isVideoMuted}
            onToggleAudio={toggleAudio}
            onToggleVideo={toggleVideo}
          />
        ) : (
          <div className="glass-card p-8">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="rounded-full bg-blue-100 dark:bg-blue-900/30 p-6">
                <Video className="h-12 w-12 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Ready to start video consultation</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Click the button below to start a video call with the patient.
                </p>
              </div>
              <Button type="primary" size="large" onClick={handleStartCall} disabled={!appointment} icon={<Phone className="h-5 w-5" />}>
                Start Video Call
              </Button>
            </div>
          </div>
        )}

        {appointment && (
          <div className="glass-card p-6">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Appointment Details</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Patient</p>
                <p className="font-medium text-slate-800 dark:text-white">{appointment.patient?.userId?.name || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Time Slot</p>
                <p className="font-medium text-slate-800 dark:text-white">
                  {appointment.timeSlot ? \`\${appointment.timeSlot.start} - \${appointment.timeSlot.end}\` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Reason</p>
                <p className="font-medium text-slate-800 dark:text-white">{appointment.reason || 'N/A'}</p>
              </div>
            </div>
          </div>
        )}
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

console.log(`\nDone! Wrote ${written} doctor page files.`);
