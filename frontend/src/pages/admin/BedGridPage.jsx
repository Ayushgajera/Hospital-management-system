import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import {
  BedDouble, Plus, User, Stethoscope, Calendar, RefreshCw,
  AlertTriangle, UserPlus, LogOut, Wrench, FileText,
} from 'lucide-react'
import {
  Button, Input, Select, Modal, Tag, InputNumber,
} from 'antd'
import {
  PlusOutlined, SearchOutlined, InfoCircleOutlined,
  CheckOutlined, CloseOutlined,
} from '@ant-design/icons'
import { motion, AnimatePresence } from 'framer-motion'
import PageTransition from '@/components/common/PageTransition'
import { StatsCard } from '@/components/common/StatsCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { bedService } from '@/services/bedService'
import { adminService } from '@/services/adminService'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const { TextArea } = Input
const WARDS = ['ICU', 'General', 'Emergency', 'Pediatric', 'Maternity']
const BED_STATUSES = ['available', 'occupied', 'maintenance']

function capitalize(str) {
  if (!str) return '-'
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export default function BedGridPage() {
  const [loading, setLoading] = useState(true)
  const [grid, setGrid] = useState(null)

  // Add Bed Modal
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [newBed, setNewBed] = useState({ bedNumber: '', ward: '', status: 'available' })
  const [addLoading, setAddLoading] = useState(false)

  // Bed Detail Modal
  const [selectedBed, setSelectedBed] = useState(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [statusLoading, setStatusLoading] = useState(false)

  // Release Modal
  const [releaseModalOpen, setReleaseModalOpen] = useState(false)
  const [releaseLoading, setReleaseLoading] = useState(false)

  // Assign Modal
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [assignBed, setAssignBed] = useState(null)
  const [assignLoading, setAssignLoading] = useState(false)
  const [assignNotes, setAssignNotes] = useState('')

  // Patient search for assign
  const [patientSearch, setPatientSearch] = useState('')
  const [patientResults, setPatientResults] = useState([])
  const [patientSearching, setPatientSearching] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const patientDebounce = useRef(null)

  // Doctor search for assign
  const [doctorSearch, setDoctorSearch] = useState('')
  const [doctorResults, setDoctorResults] = useState([])
  const [doctorSearching, setDoctorSearching] = useState(false)
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const doctorDebounce = useRef(null)

  const fetchGrid = useCallback(async () => {
    try {
      setLoading(true)
      const data = await bedService.getGrid()
      setGrid(data)
    } catch {
      toast.error('Failed to load bed data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchGrid() }, [fetchGrid])

  const summary = useMemo(() => {
    if (!grid) return { total: 0, available: 0, occupied: 0, maintenance: 0 }
    return Object.values(grid).reduce(
      (acc, ward) => ({
        total: acc.total + (ward.total || 0),
        available: acc.available + (ward.available || 0),
        occupied: acc.occupied + (ward.occupied || 0),
        maintenance: acc.maintenance + (ward.maintenance || 0),
      }),
      { total: 0, available: 0, occupied: 0, maintenance: 0 }
    )
  }, [grid])

  // ── Patient search (debounced) ──
  const searchPatients = useCallback(async (query) => {
    if (!query || query.length < 2) {
      setPatientResults([])
      return
    }
    try {
      setPatientSearching(true)
      const result = await adminService.getUsers({ role: 'patient', search: query, limit: 10 })
      setPatientResults(result?.users || [])
    } catch {
      setPatientResults([])
    } finally {
      setPatientSearching(false)
    }
  }, [])

  useEffect(() => {
    if (patientDebounce.current) clearTimeout(patientDebounce.current)
    patientDebounce.current = setTimeout(() => searchPatients(patientSearch), 400)
    return () => clearTimeout(patientDebounce.current)
  }, [patientSearch, searchPatients])

  // ── Doctor search (debounced) ──
  const searchDoctors = useCallback(async (query) => {
    if (!query || query.length < 2) {
      setDoctorResults([])
      return
    }
    try {
      setDoctorSearching(true)
      const result = await adminService.getUsers({ role: 'doctor', search: query, limit: 10 })
      setDoctorResults(result?.users || [])
    } catch {
      setDoctorResults([])
    } finally {
      setDoctorSearching(false)
    }
  }, [])

  useEffect(() => {
    if (doctorDebounce.current) clearTimeout(doctorDebounce.current)
    doctorDebounce.current = setTimeout(() => searchDoctors(doctorSearch), 400)
    return () => clearTimeout(doctorDebounce.current)
  }, [doctorSearch, searchDoctors])

  // ── Handlers ──
  const handleAddBed = async () => {
    if (!newBed.bedNumber || !newBed.ward) {
      toast.error('Please fill in all required fields')
      return
    }
    try {
      setAddLoading(true)
      await bedService.create(newBed)
      toast.success('Bed added successfully')
      setAddModalOpen(false)
      setNewBed({ bedNumber: '', ward: '', status: 'available' })
      fetchGrid()
    } catch {
      toast.error('Failed to add bed')
    } finally {
      setAddLoading(false)
    }
  }

  const handleBedClick = (bed) => {
    setSelectedBed(bed)
    setNewStatus(bed.status)
    setDetailModalOpen(true)
  }

  const handleStatusChange = async () => {
    if (!selectedBed || !newStatus) return
    try {
      setStatusLoading(true)
      await bedService.updateStatus(selectedBed._id, newStatus)
      toast.success('Bed status updated')
      setDetailModalOpen(false)
      fetchGrid()
    } catch {
      toast.error('Failed to update status')
    } finally {
      setStatusLoading(false)
    }
  }

  const handleOpenAssign = (bed) => {
    setAssignBed(bed || selectedBed)
    setSelectedPatient(null)
    setSelectedDoctor(null)
    setPatientSearch('')
    setDoctorSearch('')
    setPatientResults([])
    setDoctorResults([])
    setAssignNotes('')
    setDetailModalOpen(false)
    setAssignModalOpen(true)
  }

  const handleConfirmAssign = async () => {
    if (!assignBed) return
    if (!selectedPatient) {
      toast.error('Please select a patient')
      return
    }
    try {
      setAssignLoading(true)
      await bedService.assign(
        assignBed._id,
        selectedPatient._id,
        selectedDoctor?._id || undefined,
        assignNotes || undefined,
      )
      toast.success(`Patient ${selectedPatient.name} assigned to bed ${assignBed.bedNumber}`)
      setAssignModalOpen(false)
      fetchGrid()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to assign bed')
    } finally {
      setAssignLoading(false)
    }
  }

  const handleOpenRelease = () => {
    setReleaseModalOpen(true)
  }

  const handleConfirmRelease = async () => {
    if (!selectedBed) return
    try {
      setReleaseLoading(true)
      await bedService.release(selectedBed._id)
      toast.success(`Bed ${selectedBed.bedNumber} released successfully`)
      setReleaseModalOpen(false)
      setDetailModalOpen(false)
      fetchGrid()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to release bed')
    } finally {
      setReleaseLoading(false)
    }
  }

  if (loading && !grid) return <PageLoader />

  if (!grid) {
    return (
      <PageTransition>
        <EmptyState
          icon={BedDouble}
          title="Failed to load bed data"
          description="Could not retrieve bed grid information."
          action={<Button onClick={fetchGrid}>Try Again</Button>}
        />
      </PageTransition>
    )
  }

  const statusColor = (status) => {
    if (status === 'available') return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
    if (status === 'occupied') return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
    return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
  }

  const statusTag = (status) => {
    if (status === 'available') return <Tag color="green">Available</Tag>
    if (status === 'occupied') return <Tag color="red">Occupied</Tag>
    return <Tag color="orange">Maintenance</Tag>
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Bed Management</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Visual bed grid by ward — assign patients and manage beds</p>
          </div>
          <div className="flex items-center gap-2">
            <Button icon={<RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />} onClick={fetchGrid}>
              Refresh
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddModalOpen(true)}>
              Add Bed
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Total Beds" value={summary.total} icon={BedDouble} />
          <StatsCard title="Available" value={summary.available} icon={BedDouble} className="border-l-4 border-l-green-500" />
          <StatsCard title="Occupied" value={summary.occupied} icon={BedDouble} className="border-l-4 border-l-red-500" />
          <StatsCard title="Maintenance" value={summary.maintenance} icon={BedDouble} className="border-l-4 border-l-yellow-500" />
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 text-sm">
          <span className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-green-400" /> Available</span>
          <span className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-red-400" /> Occupied</span>
          <span className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-yellow-400" /> Maintenance</span>
        </div>

        {/* Ward Grids */}
        <div className="space-y-4">
          {Object.entries(grid).map(([wardName, wardData]) => (
            <motion.div
              key={wardName}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="glass-card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white">{wardName} Ward</h3>
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="text-green-600 dark:text-green-400 font-medium">{wardData.available} available</span>
                  <span>{wardData.total} total</span>
                </div>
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
                        'rounded-xl border p-3 text-center text-sm transition-all cursor-pointer hover:shadow-md',
                        statusColor(bed.status),
                      )}
                    >
                      <p className="font-bold text-xs text-slate-800 dark:text-white">{bed.bedNumber}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize mt-0.5">{bed.status}</p>
                      {bed.patient && (
                        <p className="text-[10px] mt-1 truncate text-slate-600 dark:text-slate-300 font-medium">
                          {bed.patient.userId?.name || 'Patient'}
                        </p>
                      )}
                    </motion.button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">No beds in this ward</p>
              )}
            </motion.div>
          ))}
        </div>

        {/* ─── Bed Detail Modal ─── */}
        <Modal
          open={detailModalOpen}
          onCancel={() => setDetailModalOpen(false)}
          title={null}
          footer={null}
          centered
          width={480}
          destroyOnClose
        >
          {selectedBed && (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className={cn(
                  'h-10 w-10 rounded-xl flex items-center justify-center',
                  selectedBed.status === 'available' && 'bg-green-100 dark:bg-green-500/10',
                  selectedBed.status === 'occupied' && 'bg-red-100 dark:bg-red-500/10',
                  selectedBed.status === 'maintenance' && 'bg-yellow-100 dark:bg-yellow-500/10',
                )}>
                  <BedDouble className={cn(
                    'h-5 w-5',
                    selectedBed.status === 'available' && 'text-green-600 dark:text-green-400',
                    selectedBed.status === 'occupied' && 'text-red-600 dark:text-red-400',
                    selectedBed.status === 'maintenance' && 'text-yellow-600 dark:text-yellow-400',
                  )} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">Bed {selectedBed.bedNumber}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{selectedBed.ward} Ward</span>
                    {statusTag(selectedBed.status)}
                  </div>
                </div>
              </div>

              {/* Patient Info (if occupied) */}
              {selectedBed.status === 'occupied' && selectedBed.patient && (
                <div className="glass rounded-xl p-4 space-y-2.5">
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-white">Patient Details</h4>
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-blue-500 shrink-0" />
                    <span className="font-medium text-slate-800 dark:text-white">
                      {selectedBed.patient.userId?.name || 'Unknown Patient'}
                    </span>
                  </div>
                  {selectedBed.assignedDoctor && (
                    <div className="flex items-center gap-2 text-sm">
                      <Stethoscope className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span className="text-slate-600 dark:text-slate-300">
                        Dr. {selectedBed.assignedDoctor.userId?.name || 'Unknown'}
                      </span>
                    </div>
                  )}
                  {selectedBed.admissionDate && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-amber-500 shrink-0" />
                      <span className="text-slate-600 dark:text-slate-300">
                        Admitted {new Date(selectedBed.admissionDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {selectedBed.notes && (
                    <div className="flex items-start gap-2 text-sm">
                      <FileText className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <span className="text-slate-500 dark:text-slate-400">{selectedBed.notes}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Change Status */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Change Status</label>
                <div className="flex gap-2">
                  <Select
                    value={newStatus}
                    onChange={setNewStatus}
                    className="flex-1"
                    size="large"
                    options={BED_STATUSES.map((s) => ({ value: s, label: capitalize(s) }))}
                  />
                  <Button
                    onClick={handleStatusChange}
                    disabled={newStatus === selectedBed.status}
                    loading={statusLoading}
                    size="large"
                  >
                    Update
                  </Button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                {selectedBed.status === 'available' && (
                  <Button
                    type="primary"
                    block
                    icon={<UserPlus className="h-4 w-4" />}
                    size="large"
                    onClick={() => handleOpenAssign(selectedBed)}
                  >
                    Assign Patient
                  </Button>
                )}
                {selectedBed.status === 'occupied' && (
                  <Button
                    type="primary"
                    danger
                    block
                    icon={<LogOut className="h-4 w-4" />}
                    size="large"
                    onClick={handleOpenRelease}
                  >
                    Release / Discharge
                  </Button>
                )}
              </div>
            </div>
          )}
        </Modal>

        {/* ─── Assign Patient Modal ─── */}
        <Modal
          open={assignModalOpen}
          onCancel={() => setAssignModalOpen(false)}
          title={null}
          footer={null}
          centered
          width={520}
          destroyOnClose
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center">
                <UserPlus className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Assign Patient to Bed</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Bed {assignBed?.bedNumber} — {assignBed?.ward} Ward
                </p>
              </div>
            </div>

            {/* Patient Search */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Patient <span className="text-red-500">*</span>
              </label>

              {selectedPatient ? (
                <div className="glass rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-white">{selectedPatient.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{selectedPatient.email}</p>
                    </div>
                  </div>
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<CloseOutlined />}
                    onClick={() => { setSelectedPatient(null); setPatientSearch('') }}
                  />
                </div>
              ) : (
                <>
                  <Input
                    prefix={<SearchOutlined />}
                    placeholder="Search patient by name..."
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    size="large"
                    allowClear
                  />
                  {patientSearching && (
                    <p className="text-xs text-slate-400">Searching...</p>
                  )}
                  {patientResults.length > 0 && (
                    <div className="glass rounded-xl max-h-40 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {patientResults.map((p) => (
                        <button
                          key={p._id}
                          onClick={() => { setSelectedPatient(p); setPatientResults([]); setPatientSearch(p.name) }}
                          className="w-full text-left px-3 py-2.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors flex items-center gap-2"
                        >
                          <div className="h-7 w-7 rounded-full bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
                            <User className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800 dark:text-white">{p.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{p.email}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  {patientSearch.length >= 2 && !patientSearching && patientResults.length === 0 && (
                    <p className="text-xs text-slate-400">No patients found</p>
                  )}
                </>
              )}
            </div>

            {/* Doctor Search */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Assign Doctor <span className="text-slate-400">(optional)</span>
              </label>

              {selectedDoctor ? (
                <div className="glass rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center">
                      <Stethoscope className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-white">Dr. {selectedDoctor.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{selectedDoctor.email}</p>
                    </div>
                  </div>
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<CloseOutlined />}
                    onClick={() => { setSelectedDoctor(null); setDoctorSearch('') }}
                  />
                </div>
              ) : (
                <>
                  <Input
                    prefix={<SearchOutlined />}
                    placeholder="Search doctor by name..."
                    value={doctorSearch}
                    onChange={(e) => setDoctorSearch(e.target.value)}
                    size="large"
                    allowClear
                  />
                  {doctorSearching && (
                    <p className="text-xs text-slate-400">Searching...</p>
                  )}
                  {doctorResults.length > 0 && (
                    <div className="glass rounded-xl max-h-40 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {doctorResults.map((d) => (
                        <button
                          key={d._id}
                          onClick={() => { setSelectedDoctor(d); setDoctorResults([]); setDoctorSearch(d.name) }}
                          className="w-full text-left px-3 py-2.5 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors flex items-center gap-2"
                        >
                          <div className="h-7 w-7 rounded-full bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
                            <Stethoscope className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800 dark:text-white">Dr. {d.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{d.email}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  {doctorSearch.length >= 2 && !doctorSearching && doctorResults.length === 0 && (
                    <p className="text-xs text-slate-400">No doctors found</p>
                  )}
                </>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Notes <span className="text-slate-400">(optional)</span>
              </label>
              <TextArea
                value={assignNotes}
                onChange={(e) => setAssignNotes(e.target.value)}
                rows={2}
                placeholder="e.g., Post-surgery observation, Emergency admission..."
                maxLength={300}
                showCount
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setAssignModalOpen(false)}>Cancel</Button>
              <Button
                type="primary"
                icon={<CheckOutlined />}
                loading={assignLoading}
                disabled={!selectedPatient}
                onClick={handleConfirmAssign}
              >
                Assign Patient
              </Button>
            </div>
          </div>
        </Modal>

        {/* ─── Release / Discharge Modal ─── */}
        <Modal
          open={releaseModalOpen}
          onCancel={() => setReleaseModalOpen(false)}
          title={null}
          footer={null}
          centered
          width={440}
          destroyOnClose
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-red-100 dark:bg-red-500/10 flex items-center justify-center">
                <LogOut className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Release Bed</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Discharge patient and free the bed</p>
              </div>
            </div>

            {selectedBed && (
              <div className="glass rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800 dark:text-white">
                    Bed {selectedBed.bedNumber}
                  </span>
                  <Tag color="blue">{selectedBed.ward} Ward</Tag>
                </div>
                {selectedBed.patient && (
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <User className="h-4 w-4 text-blue-500" />
                    <span>{selectedBed.patient.userId?.name || 'Unknown Patient'}</span>
                  </div>
                )}
                {selectedBed.assignedDoctor && (
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <Stethoscope className="h-4 w-4 text-emerald-500" />
                    <span>Dr. {selectedBed.assignedDoctor.userId?.name || 'Unknown'}</span>
                  </div>
                )}
                {selectedBed.admissionDate && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Admitted {new Date(selectedBed.admissionDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            )}

            <p className="text-sm text-slate-600 dark:text-slate-300">
              This will discharge the patient and set the bed status back to <strong>available</strong>.
              A notification will be sent to the patient.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setReleaseModalOpen(false)}>Cancel</Button>
              <Button type="primary" danger loading={releaseLoading} onClick={handleConfirmRelease}>
                Release Bed
              </Button>
            </div>
          </div>
        </Modal>

        {/* ─── Add Bed Modal ─── */}
        <Modal
          open={addModalOpen}
          onCancel={() => setAddModalOpen(false)}
          title={null}
          footer={null}
          centered
          width={460}
          destroyOnClose
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center">
                <Plus className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Add New Bed</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Add a bed to a ward</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Bed Number <span className="text-red-500">*</span>
                </label>
                <Input
                  value={newBed.bedNumber}
                  onChange={(e) => setNewBed({ ...newBed, bedNumber: e.target.value })}
                  placeholder="e.g., ICU-101"
                  size="large"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Ward <span className="text-red-500">*</span>
                </label>
                <Select
                  value={newBed.ward || undefined}
                  onChange={(v) => setNewBed({ ...newBed, ward: v })}
                  placeholder="Select ward"
                  className="w-full"
                  size="large"
                  options={WARDS.map((w) => ({ value: w, label: w }))}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Initial Status</label>
                <Select
                  value={newBed.status}
                  onChange={(v) => setNewBed({ ...newBed, status: v })}
                  className="w-full"
                  size="large"
                  options={BED_STATUSES.map((s) => ({ value: s, label: capitalize(s) }))}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setAddModalOpen(false)}>Cancel</Button>
              <Button type="primary" loading={addLoading} onClick={handleAddBed}>
                Add Bed
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </PageTransition>
  )
}
