import { useState, useEffect } from 'react'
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
  Eye,
  Pencil,
} from 'lucide-react'
import { Button, Tabs, Tag, Modal, Input } from 'antd'
import { EditOutlined, EyeOutlined } from '@ant-design/icons'
import { motion } from 'framer-motion'
import PageTransition from '@/components/common/PageTransition'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { cardHover } from '@/config/motionVariants'
import { doctorService } from '@/services/doctorService'
import { prescriptionService } from '@/services/prescriptionService'
import toast from 'react-hot-toast'

const { TextArea } = Input

export default function PatientHistoryPage() {
  const { patientId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [history, setHistory] = useState(null)

  // Prescription detail/edit
  const [rxDetailOpen, setRxDetailOpen] = useState(false)
  const [rxDetail, setRxDetail] = useState(null)
  const [rxDetailLoading, setRxDetailLoading] = useState(false)
  const [rxEditOpen, setRxEditOpen] = useState(false)
  const [rxEditData, setRxEditData] = useState({ diagnosis: '', additionalNotes: '' })
  const [rxEditLoading, setRxEditLoading] = useState(false)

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

  const handleViewPrescription = async (rx) => {
    try {
      setRxDetailLoading(true)
      setRxDetailOpen(true)
      const data = await prescriptionService.get(rx._id)
      setRxDetail(data)
    } catch {
      toast.error('Failed to load prescription details')
      setRxDetailOpen(false)
    } finally {
      setRxDetailLoading(false)
    }
  }

  const handleOpenEdit = (rx) => {
    const detail = rxDetail || rx
    setRxEditData({
      diagnosis: detail.diagnosis || '',
      additionalNotes: detail.additionalNotes || '',
    })
    setRxDetailOpen(false)
    setRxEditOpen(true)
  }

  const handleSaveEdit = async () => {
    if (!rxDetail) return
    try {
      setRxEditLoading(true)
      await prescriptionService.update(rxDetail._id, rxEditData)
      toast.success('Prescription updated')
      setRxEditOpen(false)
      fetchHistory()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update prescription')
    } finally {
      setRxEditLoading(false)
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
      label: `Appointments (${appointments.length})`,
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
                          {apt.timeSlot ? `${apt.timeSlot.start} - ${apt.timeSlot.end}` : 'No time slot'} &middot; {apt.type || 'offline'}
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
      label: `Prescriptions (${prescriptions.length})`,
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
                      <div className="flex items-center gap-2">
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {rx.createdAt ? format(new Date(rx.createdAt), 'MMM dd, yyyy') : ''}
                        </p>
                        <Button size="small" type="text" icon={<EyeOutlined />} title="View Details" onClick={() => handleViewPrescription(rx)} />
                      </div>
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
      label: `Lab Reports (${labReports.length})`,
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
                  ` / ${Math.floor((Date.now() - new Date(patient.dateOfBirth)) / 31557600000)} yrs`}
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

        {/* Prescription Detail Modal */}
        <Modal
          open={rxDetailOpen}
          onCancel={() => setRxDetailOpen(false)}
          title={null}
          footer={null}
          centered
          width={540}
          destroyOnClose
        >
          {rxDetailLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            </div>
          ) : rxDetail ? (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-purple-100 dark:bg-purple-500/10 flex items-center justify-center">
                  <Pill className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">Prescription Details</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {rxDetail.createdAt ? format(new Date(rxDetail.createdAt), 'MMM dd, yyyy') : ''}
                  </p>
                </div>
              </div>

              <div className="glass rounded-xl p-4 space-y-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Diagnosis</p>
                  <p className="font-medium text-slate-800 dark:text-white">{rxDetail.diagnosis || 'Not specified'}</p>
                </div>
                {rxDetail.doctor?.userId?.name && (
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Prescribed By</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300">Dr. {rxDetail.doctor.userId.name}</p>
                  </div>
                )}
              </div>

              {rxDetail.medicines?.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-white">Medicines</h4>
                  <div className="space-y-2">
                    {rxDetail.medicines.map((m, i) => (
                      <div key={i} className="glass rounded-xl p-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-800 dark:text-white">{m.medicine?.name || 'Medicine'}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {m.dosage} &middot; {m.frequency} &middot; {m.duration}
                          </p>
                        </div>
                        {m.instructions && (
                          <p className="text-xs text-slate-400 max-w-[150px] text-right">{m.instructions}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {rxDetail.additionalNotes && (
                <div className="glass rounded-xl p-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Additional Notes</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{rxDetail.additionalNotes}</p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button onClick={() => setRxDetailOpen(false)}>Close</Button>
                <Button type="primary" icon={<EditOutlined />} onClick={() => handleOpenEdit(rxDetail)}>
                  Edit Prescription
                </Button>
              </div>
            </div>
          ) : null}
        </Modal>

        {/* Edit Prescription Modal */}
        <Modal
          open={rxEditOpen}
          onCancel={() => setRxEditOpen(false)}
          title={null}
          footer={null}
          centered
          width={480}
          destroyOnClose
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center">
                <Pencil className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Edit Prescription</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Update diagnosis and notes</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Diagnosis</label>
                <Input
                  value={rxEditData.diagnosis}
                  onChange={(e) => setRxEditData((p) => ({ ...p, diagnosis: e.target.value }))}
                  placeholder="e.g., Upper respiratory tract infection"
                  size="large"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Additional Notes</label>
                <TextArea
                  value={rxEditData.additionalNotes}
                  onChange={(e) => setRxEditData((p) => ({ ...p, additionalNotes: e.target.value }))}
                  rows={3}
                  placeholder="Any additional instructions..."
                  maxLength={500}
                  showCount
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setRxEditOpen(false)}>Cancel</Button>
              <Button type="primary" loading={rxEditLoading} onClick={handleSaveEdit}>
                Save Changes
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </PageTransition>
  )
}
