const fs = require('fs');
const path = require('path');

const base = path.join(__dirname);

const files = {
  'src/components/patient/AppointmentCard.jsx': `import { Button } from 'antd'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Calendar, Clock, Video, MapPin } from 'lucide-react'

export function AppointmentCard({ appointment, onCancel, onViewQueue }) {
  const doctor = appointment.doctor?.userId || appointment.doctor || {}
  const date = new Date(appointment.date)

  return (
    <div className="glass rounded-xl p-4 hover:shadow-md transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-slate-900 dark:text-white truncate">Dr. {doctor.name || 'Unknown'}</h4>
            <StatusBadge status={appointment.status} />
          </div>

          {appointment.doctor?.specialization && (
            <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">{appointment.doctor.specialization}</p>
          )}

          <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{date.toLocaleDateString()}</span>
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{appointment.timeSlot?.start} - {appointment.timeSlot?.end}</span>
            <span className="flex items-center gap-1">
              {appointment.type === 'online' ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
              {appointment.type === 'online' ? 'Online' : 'In-Person'}
            </span>
          </div>

          {appointment.tokenNumber && (
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Token: #{appointment.tokenNumber}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          {appointment.status === 'confirmed' && appointment.type === 'online' && (
            <a href={\`/patient/video/\${appointment._id}\`}>
              <Button size="small" type="primary">Join Call</Button>
            </a>
          )}
          {(appointment.status === 'pending' || appointment.status === 'confirmed') && onViewQueue && (
            <Button size="small" onClick={() => onViewQueue(appointment)}>View Queue</Button>
          )}
          {(appointment.status === 'pending' || appointment.status === 'confirmed') && onCancel && (
            <Button size="small" danger onClick={() => onCancel(appointment)}>Cancel</Button>
          )}
        </div>
      </div>
    </div>
  )
}
`,

  'src/components/patient/DoctorCard.jsx': `import { Button } from 'antd'
import { Clock, IndianRupee } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'

export function DoctorCard({ doctor }) {
  const navigate = useNavigate()
  const user = doctor.userId || {}
  const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'DR'

  return (
    <motion.div {...cardHover} className="glass-card rounded-2xl p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 text-lg font-bold shrink-0">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base truncate text-slate-900 dark:text-white">Dr. {user.name}</h3>
          <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">{doctor.specialization}</p>

          <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{doctor.experience} yrs exp</span>
            <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" />{doctor.consultationFee}</span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className={\`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-semibold border \${doctor.isAvailable ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20'}\`}>
              {doctor.isAvailable ? 'Available' : 'Unavailable'}
            </span>
            <Button size="small" type="primary" onClick={() => navigate(\`/patient/book/\${doctor._id}\`)}>
              Book Now
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
`,

  'src/components/patient/LabReportCard.jsx': `import { StatusBadge } from '@/components/common/StatusBadge'
import { Clock, TestTube } from 'lucide-react'

export function LabReportCard({ report }) {
  const doctor = report.doctor?.userId || report.doctor || {}

  return (
    <div className="glass rounded-xl p-4 hover:shadow-md transition-all">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
          <TestTube className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          {report.testType || 'Lab Report'}
        </h4>
        <StatusBadge status={report.status} />
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">Dr. {doctor.name || 'Unknown'}</p>
      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1">
        <Clock className="h-3 w-3" />
        {new Date(report.createdAt).toLocaleDateString()}
      </p>

      {report.results?.length > 0 && (
        <div className="mt-3 space-y-1.5 glass rounded-lg p-2.5">
          {report.results.slice(0, 3).map((result, i) => (
            <div key={i} className="flex justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">{result.parameter}</span>
              <span className={result.isAbnormal ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-slate-700 dark:text-slate-300 font-medium'}>
                {result.value} {result.unit}
              </span>
            </div>
          ))}
          {report.results.length > 3 && (
            <p className="text-xs text-slate-400">+{report.results.length - 3} more parameters</p>
          )}
        </div>
      )}

      {report.reportFile && (
        <a href={report.reportFile} target="_blank" rel="noopener noreferrer"
          className="mt-2 inline-block text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium">
          View Full Report
        </a>
      )}
    </div>
  )
}
`,

  'src/components/patient/PrescriptionCard.jsx': `import { StatusBadge } from '@/components/common/StatusBadge'
import { Clock, FileText } from 'lucide-react'

export function PrescriptionCard({ prescription }) {
  const doctor = prescription.doctor?.userId || prescription.doctor || {}

  return (
    <div className="glass rounded-xl p-4 hover:shadow-md transition-all">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
          <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          Prescription
        </h4>
        <StatusBadge status={prescription.status || 'completed'} />
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">Dr. {doctor.name || 'Unknown'}</p>
      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1">
        <Clock className="h-3 w-3" />
        {new Date(prescription.createdAt).toLocaleDateString()}
      </p>

      {prescription.medicines?.length > 0 && (
        <div className="mt-3 space-y-1.5 glass rounded-lg p-2.5">
          {prescription.medicines.slice(0, 3).map((med, i) => (
            <p key={i} className="text-xs text-slate-700 dark:text-slate-300">
              <span className="font-medium">{med.medicine?.name || med.name}</span> - {med.dosage} ({med.duration})
            </p>
          ))}
          {prescription.medicines.length > 3 && (
            <p className="text-xs text-slate-400">+{prescription.medicines.length - 3} more</p>
          )}
        </div>
      )}

      {prescription.notes && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 italic">{prescription.notes}</p>
      )}
    </div>
  )
}
`,

  'src/components/patient/QueueDisplay.jsx': `import { cn } from '@/lib/utils'

export function QueueDisplay({ queue, currentPatientId }) {
  if (!queue?.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">No patients in queue.</p>
  }

  return (
    <div className="space-y-2">
      {queue.map((item) => {
        const isCurrentUser = item.patientId === currentPatientId
        return (
          <div key={item.appointmentId} className={cn(
            'glass rounded-xl p-3 flex items-center justify-between transition-all',
            isCurrentUser && 'ring-2 ring-blue-500/30 bg-blue-50/50 dark:bg-blue-500/5'
          )}>
            <div className="flex items-center gap-3">
              <div className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold',
                isCurrentUser ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              )}>
                {item.position}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {isCurrentUser ? 'You' : item.patientName || \`Patient #\${item.tokenNumber}\`}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Token #{item.tokenNumber} | {item.timeSlot?.start} - {item.timeSlot?.end}
                </p>
              </div>
            </div>
            <span className={cn(
              'rounded-lg px-2 py-0.5 text-xs font-semibold border',
              item.status === 'confirmed'
                ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20'
            )}>
              {item.status}
            </span>
          </div>
        )
      })}
    </div>
  )
}
`,

  'src/components/patient/SlotPicker.jsx': `import { Button } from 'antd'
import { cn } from '@/lib/utils'

export function SlotPicker({ slots, bookedSlots = [], selectedSlot, onSelect }) {
  if (!slots?.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">No slots available for this date.</p>
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
      {slots.map((slot) => {
        const isBooked = bookedSlots.includes(slot.startTime)
        const isSelected = selectedSlot?.startTime === slot.startTime

        return (
          <Button
            key={slot.startTime}
            type={isSelected ? 'primary' : 'default'}
            size="small"
            disabled={isBooked}
            onClick={() => onSelect(slot)}
            className={cn('text-xs', isBooked && 'opacity-50 line-through')}
          >
            {slot.startTime} - {slot.endTime}
          </Button>
        )
      })}
    </div>
  )
}
`,

  'src/pages/patient/DoctorSearchPage.jsx': `import { useState, useEffect } from 'react'
import { Search, UserSearch, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button, Input } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { PageTransition } from '@/components/common/PageTransition'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { DoctorCard } from '@/components/patient/DoctorCard'
import { patientService } from '@/services/patientService'
import toast from 'react-hot-toast'

export default function DoctorSearchPage() {
  const [loading, setLoading] = useState(true)
  const [doctors, setDoctors] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [filters, setFilters] = useState({ name: '', specialization: '', experience: '', maxFee: '' })
  const [activeFilters, setActiveFilters] = useState({})

  useEffect(() => { fetchDoctors({}, 1) }, [])

  const fetchDoctors = async (searchFilters, page = 1) => {
    try {
      setLoading(true)
      const params = { page, limit: 12 }
      if (searchFilters.name) params.name = searchFilters.name
      if (searchFilters.specialization) params.specialization = searchFilters.specialization
      if (searchFilters.experience) params.experience = searchFilters.experience
      if (searchFilters.maxFee) params.maxFee = searchFilters.maxFee
      const data = await patientService.searchDoctors(params)
      setDoctors(data.doctors || [])
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 })
    } catch (error) {
      toast.error('Failed to fetch doctors')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    const newFilters = { ...filters }
    setActiveFilters(newFilters)
    fetchDoctors(newFilters, 1)
  }

  const handleKeyDown = (e) => { if (e.key === 'Enter') handleSearch() }

  const handlePageChange = (newPage) => { fetchDoctors(activeFilters, newPage) }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Find a Doctor</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Search and filter doctors by specialization, experience, and fees</p>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Search Filters</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Doctor Name</label>
              <Input placeholder="Search by name..." value={filters.name} onChange={(e) => setFilters(prev => ({ ...prev, name: e.target.value }))} onKeyDown={handleKeyDown} prefix={<SearchOutlined className="text-slate-400" />} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Specialization</label>
              <Input placeholder="e.g. Cardiology" value={filters.specialization} onChange={(e) => setFilters(prev => ({ ...prev, specialization: e.target.value }))} onKeyDown={handleKeyDown} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Min Experience (yrs)</label>
              <Input type="number" min={0} placeholder="e.g. 5" value={filters.experience} onChange={(e) => setFilters(prev => ({ ...prev, experience: e.target.value }))} onKeyDown={handleKeyDown} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Max Fee</label>
              <Input type="number" min={0} placeholder="e.g. 1000" value={filters.maxFee} onChange={(e) => setFilters(prev => ({ ...prev, maxFee: e.target.value }))} onKeyDown={handleKeyDown} />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>Search</Button>
          </div>
        </div>

        {loading ? <PageLoader /> : doctors.length === 0 ? (
          <EmptyState icon={UserSearch} title="No doctors found" description="Try adjusting your search filters to find available doctors." />
        ) : (
          <>
            <p className="text-sm text-slate-500 dark:text-slate-400">Showing {doctors.length} of {pagination.total} doctors</p>
            <AnimatedList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor) => (
                <AnimatedListItem key={doctor._id}><DoctorCard doctor={doctor} /></AnimatedListItem>
              ))}
            </AnimatedList>
            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button disabled={pagination.page <= 1} onClick={() => handlePageChange(pagination.page - 1)}>Previous</Button>
                <span className="text-sm text-slate-500 dark:text-slate-400 px-3">Page {pagination.page} of {pagination.pages}</span>
                <Button disabled={pagination.page >= pagination.pages} onClick={() => handlePageChange(pagination.page + 1)}>Next</Button>
              </div>
            )}
          </>
        )}
      </div>
    </PageTransition>
  )
}
`,

  'src/pages/patient/SymptomSearchPage.jsx': `import { useState } from 'react'
import { Search, X, Stethoscope, Plus } from 'lucide-react'
import { Button, Input, Tag, Divider } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { EmptyState } from '@/components/common/EmptyState'
import { PageTransition } from '@/components/common/PageTransition'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { DoctorCard } from '@/components/patient/DoctorCard'
import { patientService } from '@/services/patientService'
import toast from 'react-hot-toast'

const COMMON_SYMPTOMS = ['Headache','Fever','Cough','Back Pain','Fatigue','Nausea','Chest Pain','Sore Throat','Shortness of Breath','Dizziness','Stomach Pain','Joint Pain','Skin Rash','Anxiety','Insomnia']

export default function SymptomSearchPage() {
  const [inputValue, setInputValue] = useState('')
  const [symptoms, setSymptoms] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [results, setResults] = useState(null)

  const addSymptom = (symptom) => {
    const trimmed = symptom.trim()
    if (!trimmed) return
    const normalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase()
    if (symptoms.some(s => s.toLowerCase() === normalized.toLowerCase())) { toast.error('Symptom already added'); return }
    setSymptoms(prev => [...prev, normalized])
    setInputValue('')
  }

  const removeSymptom = (s) => setSymptoms(prev => prev.filter(x => x !== s))

  const handleSearch = async () => {
    if (symptoms.length === 0) { toast.error('Please add at least one symptom'); return }
    try {
      setLoading(true)
      const data = await patientService.symptomSearch(symptoms)
      setResults(data)
      setSearched(true)
    } catch { toast.error('Failed to search symptoms') } finally { setLoading(false) }
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Symptom Search</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Describe your symptoms and we will recommend the right specialists</p>
        </div>

        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Your Symptoms</h3>
          <div className="flex gap-2">
            <Input placeholder="Type a symptom and press Enter..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSymptom(inputValue) } }} />
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => addSymptom(inputValue)} disabled={!inputValue.trim()} />
          </div>

          {symptoms.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {symptoms.map(s => (
                <Tag key={s} closable onClose={() => removeSymptom(s)} className="rounded-lg px-3 py-1 text-sm bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20">
                  {s}
                </Tag>
              ))}
            </div>
          )}

          <Divider className="my-2" />

          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">Common Symptoms</p>
            <div className="flex flex-wrap gap-2">
              {COMMON_SYMPTOMS.map(s => {
                const isAdded = symptoms.some(x => x.toLowerCase() === s.toLowerCase())
                return (
                  <Button key={s} size="small" type={isAdded ? 'primary' : 'default'} ghost={isAdded} disabled={isAdded} onClick={() => addSymptom(s)} className="text-xs">
                    {isAdded ? s : '+ ' + s}
                  </Button>
                )
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} disabled={symptoms.length === 0} loading={loading}>
              Search Doctors
            </Button>
          </div>
        </div>

        {searched && results && (
          <div className="space-y-6">
            {results.matchedSymptoms?.length > 0 && (
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Matched Symptoms</h3>
                <div className="flex flex-wrap gap-2">
                  {results.matchedSymptoms.map(s => <Tag key={s} className="rounded-lg">{s}</Tag>)}
                </div>
              </div>
            )}
            {results.recommendedSpecializations?.length > 0 && (
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Recommended Specializations</h3>
                <div className="flex flex-wrap gap-2">
                  {results.recommendedSpecializations.map(spec => (
                    <Tag key={spec} color="blue" className="rounded-lg px-3 py-1">{spec}</Tag>
                  ))}
                </div>
              </div>
            )}
            {results.doctors?.length > 0 ? (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Recommended Doctors ({results.doctors.length})</h2>
                <AnimatedList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {results.doctors.map(d => <AnimatedListItem key={d._id}><DoctorCard doctor={d} /></AnimatedListItem>)}
                </AnimatedList>
              </div>
            ) : (
              <EmptyState icon={Stethoscope} title="No matching doctors found" description="Try different symptoms or use the doctor search page." />
            )}
          </div>
        )}

        {!searched && <EmptyState icon={Stethoscope} title="Describe your symptoms" description="Add your symptoms above and click search to find recommended specialists." />}
      </div>
    </PageTransition>
  )
}
`,

  'src/pages/patient/BookAppointmentPage.jsx': `import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CalendarDays, Clock, Video, MapPin, Loader2 } from 'lucide-react'
import { Button, Input, Divider } from 'antd'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { PageTransition } from '@/components/common/PageTransition'
import { SlotPicker } from '@/components/patient/SlotPicker'
import { patientService } from '@/services/patientService'
import { appointmentService } from '@/services/appointmentService'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'
import toast from 'react-hot-toast'

export default function BookAppointmentPage() {
  const { doctorId } = useParams()
  const navigate = useNavigate()
  const [doctor, setDoctor] = useState(null)
  const [loadingDoctor, setLoadingDoctor] = useState(true)
  const [selectedDate, setSelectedDate] = useState('')
  const [slotsData, setSlotsData] = useState(null)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [appointmentType, setAppointmentType] = useState('offline')
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (doctorId) {
      (async () => {
        try {
          setLoadingDoctor(true)
          const data = await patientService.searchDoctors({ page: 1, limit: 100 })
          const found = data.doctors?.find(d => d._id === doctorId)
          if (found) setDoctor(found)
          else toast.error('Doctor not found')
        } catch { toast.error('Failed to load doctor information') } finally { setLoadingDoctor(false) }
      })()
    }
  }, [doctorId])

  useEffect(() => { setSelectedDate(new Date().toISOString().split('T')[0]) }, [])

  useEffect(() => {
    if (doctorId && selectedDate) {
      (async () => {
        try {
          setLoadingSlots(true); setSelectedSlot(null)
          const data = await appointmentService.getSlots(doctorId, selectedDate)
          setSlotsData(data)
        } catch { toast.error('Failed to load available slots'); setSlotsData(null) } finally { setLoadingSlots(false) }
      })()
    }
  }, [doctorId, selectedDate])

  const handleSubmit = async () => {
    if (!selectedSlot) { toast.error('Please select a time slot'); return }
    try {
      setSubmitting(true)
      await appointmentService.create({ doctorId, date: selectedDate, timeSlot: { start: selectedSlot.startTime, end: selectedSlot.endTime }, type: appointmentType, reason: reason.trim() || undefined })
      toast.success('Appointment booked successfully!')
      navigate('/patient/appointments')
    } catch (error) { toast.error(error.response?.data?.message || 'Failed to book appointment') } finally { setSubmitting(false) }
  }

  if (loadingDoctor) return <PageLoader />
  if (!doctor) return <EmptyState icon={CalendarDays} title="Doctor not found" description="The doctor you are looking for does not exist." action={<Button onClick={() => navigate('/patient/doctors')}>Browse Doctors</Button>} />

  const user = doctor.userId || {}
  const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'DR'

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Book Appointment</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Schedule your visit with the doctor</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Doctor Info */}
          <motion.div {...cardHover} className="glass-card rounded-2xl p-6 lg:col-span-1">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Doctor Information</h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-600/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 text-xl font-bold">{initials}</div>
              <div>
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white">Dr. {user.name}</h3>
                <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">{doctor.specialization}</p>
              </div>
            </div>
            <Divider className="my-3" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Experience</span><span className="font-medium text-slate-900 dark:text-white">{doctor.experience} years</span></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Consultation Fee</span><span className="font-medium text-slate-900 dark:text-white">Rs. {doctor.consultationFee}</span></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Availability</span>
                <span className={\`text-xs font-semibold px-2 py-0.5 rounded-lg \${doctor.isAvailable ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}\`}>{doctor.isAvailable ? 'Available' : 'Unavailable'}</span>
              </div>
            </div>
          </motion.div>

          {/* Booking Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2"><CalendarDays className="h-4 w-4" />Select Date</h3>
              <input type="date" value={selectedDate} min={new Date().toISOString().split('T')[0]} onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
              {slotsData?.dayName && <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{slotsData.dayName}</p>}
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2"><Clock className="h-4 w-4" />Select Time Slot</h3>
              {loadingSlots ? (
                <div className="flex items-center justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /><span className="ml-2 text-sm text-slate-500">Loading slots...</span></div>
              ) : (
                <SlotPicker slots={slotsData?.slots || []} bookedSlots={slotsData?.bookedSlots || []} selectedSlot={selectedSlot} onSelect={setSelectedSlot} />
              )}
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Appointment Type</h3>
              <div className="flex gap-3">
                <Button type={appointmentType === 'offline' ? 'primary' : 'default'} className="flex-1" onClick={() => setAppointmentType('offline')} icon={<MapPin className="h-4 w-4" />}>In-Person</Button>
                <Button type={appointmentType === 'online' ? 'primary' : 'default'} className="flex-1" onClick={() => setAppointmentType('online')} icon={<Video className="h-4 w-4" />}>Online</Button>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Reason for Visit</h3>
              <Input.TextArea placeholder="Briefly describe your reason for visiting (optional)" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
            </div>

            <Button type="primary" size="large" block onClick={handleSubmit} disabled={!selectedSlot} loading={submitting} icon={<CalendarDays className="h-4 w-4" />}>
              Confirm Appointment
            </Button>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
`,

  'src/pages/patient/MyAppointmentsPage.jsx': `import { useState, useEffect, useCallback } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button, Tabs } from 'antd'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { PageTransition } from '@/components/common/PageTransition'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { AppointmentCard } from '@/components/patient/AppointmentCard'
import { QueueDisplay } from '@/components/patient/QueueDisplay'
import { appointmentService } from '@/services/appointmentService'
import toast from 'react-hot-toast'

const TAB_ITEMS = [
  { key: 'confirmed', label: 'Upcoming' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

export default function MyAppointmentsPage() {
  const [activeTab, setActiveTab] = useState('confirmed')
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [appointmentToCancel, setAppointmentToCancel] = useState(null)
  const [queueAppointment, setQueueAppointment] = useState(null)

  const fetchAppointments = useCallback(async (status, page = 1) => {
    try {
      setLoading(true)
      const data = await appointmentService.getMyAppointments({ status, page, limit: 10 })
      setAppointments(data.appointments || [])
      setPagination({ page: data.page || 1, pages: data.pages || 1, total: data.total || 0 })
    } catch { toast.error('Failed to load appointments') } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchAppointments(activeTab, 1) }, [activeTab, fetchAppointments])

  const handleConfirmCancel = async () => {
    if (!appointmentToCancel) return
    try {
      await appointmentService.cancel(appointmentToCancel._id)
      toast.success('Appointment cancelled successfully')
      setAppointmentToCancel(null)
      fetchAppointments(activeTab, pagination.page)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel appointment')
      throw error
    }
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Appointments</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">View and manage all your appointments</p>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={TAB_ITEMS.map(tab => ({
            key: tab.key,
            label: tab.label,
            children: loading ? <PageLoader /> : appointments.length === 0 ? (
              <EmptyState icon={CalendarDays} title={\`No \${tab.label.toLowerCase()} appointments\`} description={\`You don't have any \${tab.label.toLowerCase()} appointments at the moment.\`} />
            ) : (
              <div className="space-y-4 mt-4">
                <p className="text-sm text-slate-500 dark:text-slate-400">Showing {appointments.length} of {pagination.total} appointments</p>
                <AnimatedList className="space-y-3">
                  {appointments.map(appointment => (
                    <AnimatedListItem key={appointment._id}>
                      <AppointmentCard
                        appointment={appointment}
                        onCancel={tab.key === 'confirmed' || tab.key === 'pending' ? (a) => { setAppointmentToCancel(a); setCancelDialogOpen(true) } : undefined}
                        onViewQueue={tab.key === 'confirmed' || tab.key === 'pending' ? setQueueAppointment : undefined}
                      />
                    </AnimatedListItem>
                  ))}
                </AnimatedList>
                {pagination.pages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <Button disabled={pagination.page <= 1} onClick={() => fetchAppointments(activeTab, pagination.page - 1)}>Previous</Button>
                    <span className="text-sm text-slate-500 dark:text-slate-400">Page {pagination.page} of {pagination.pages}</span>
                    <Button disabled={pagination.page >= pagination.pages} onClick={() => fetchAppointments(activeTab, pagination.page + 1)}>Next</Button>
                  </div>
                )}
              </div>
            ),
          }))}
        />

        {queueAppointment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="w-full max-w-md glass-card rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Queue Status</h3>
                <Button size="small" onClick={() => setQueueAppointment(null)}>Close</Button>
              </div>
              <QueueDisplay doctorId={queueAppointment.doctor?._id} date={queueAppointment.date} />
            </div>
          </div>
        )}

        <ConfirmDialog
          open={cancelDialogOpen}
          onOpenChange={setCancelDialogOpen}
          title="Cancel Appointment"
          description={appointmentToCancel ? \`Are you sure you want to cancel your appointment with Dr. \${appointmentToCancel.doctor?.userId?.name || appointmentToCancel.doctor?.name || 'Unknown'} on \${new Date(appointmentToCancel.date).toLocaleDateString()}?\` : 'Cancel this appointment?'}
          confirmText="Cancel Appointment"
          cancelText="Keep Appointment"
          variant="destructive"
          onConfirm={handleConfirmCancel}
        />
      </div>
    </PageTransition>
  )
}
`,

  'src/pages/patient/MedicalVaultPage.jsx': `import { useState, useEffect, useCallback } from 'react'
import { FileText, TestTube, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from 'antd'
import { Timeline } from '@/components/common/Timeline'
import { EmptyState } from '@/components/common/EmptyState'
import { PageLoader } from '@/components/common/PageLoader'
import { PageTransition } from '@/components/common/PageTransition'
import { patientService } from '@/services/patientService'
import toast from 'react-hot-toast'

export default function MedicalVaultPage() {
  const [records, setRecords] = useState([])
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const limit = 10

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true)
      const data = await patientService.getMedicalVault(page, limit)
      setRecords(data.records || [])
      setPagination(data.pagination || null)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to load medical records') } finally { setLoading(false) }
  }, [page])

  useEffect(() => { fetchRecords() }, [fetchRecords])

  const formatDate = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  }

  const mapRecordToTimelineItem = (record) => {
    const isPrescription = record.recordType === 'prescription'
    const isLabReport = record.recordType === 'labReport'
    let icon = FileText, variant = 'default'
    if (isLabReport) { icon = TestTube; variant = record.status === 'completed' ? 'success' : 'default' }
    const doctorName = record.doctor?.name ? \`Dr. \${record.doctor.name}\` : 'Unknown Doctor'
    const typeLabel = isPrescription ? 'Prescription' : isLabReport ? 'Lab Report' : record.recordType || 'Record'
    return { id: record._id, icon, variant, date: formatDate(record.recordDate || record.createdAt), title: typeLabel, description: \`By \${doctorName}\` }
  }

  if (loading && page === 1) return <PageLoader />

  const timelineItems = records.map(mapRecordToTimelineItem)
  const totalPages = pagination?.totalPages || 1
  const currentPage = pagination?.currentPage || page

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Medical Vault</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Your complete medical records history</p>
        </div>

        {loading ? <PageLoader /> : records.length === 0 ? (
          <EmptyState icon={FileText} title="No medical records yet" description="Your prescriptions and lab reports will appear here once your doctor adds them." />
        ) : (
          <>
            <div className="glass-card rounded-2xl p-6">
              <Timeline items={timelineItems} />
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <Button disabled={currentPage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>
                  <ChevronLeft className="h-4 w-4 mr-1" />Previous
                </Button>
                <span className="text-sm text-slate-500 dark:text-slate-400 px-3">Page {currentPage} of {totalPages}</span>
                <Button disabled={currentPage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>
                  Next<ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </PageTransition>
  )
}
`,

  'src/pages/patient/ProfilePage.jsx': `import { useState, useEffect } from 'react'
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
`,

  'src/pages/patient/QueueTrackerPage.jsx': `import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Users, RefreshCw } from 'lucide-react'
import { Button } from 'antd'
import { QueueDisplay } from '@/components/patient/QueueDisplay'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { PageTransition } from '@/components/common/PageTransition'
import { appointmentService } from '@/services/appointmentService'
import { useSocket } from '@/hooks/useSocket'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function QueueTrackerPage() {
  const { doctorId } = useParams()
  const { socket } = useSocket()
  const { user } = useAuth()
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchQueue = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) setRefreshing(true)
      const data = await appointmentService.getQueue(doctorId, new Date().toISOString().split('T')[0])
      setQueue(data || [])
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to load queue data') } finally { setLoading(false); setRefreshing(false) }
  }, [doctorId])

  useEffect(() => { fetchQueue() }, [fetchQueue])
  useEffect(() => { const i = setInterval(() => fetchQueue(), 30000); return () => clearInterval(i) }, [fetchQueue])
  useEffect(() => {
    if (!socket) return
    const handler = (data) => { if (data?.doctorId === doctorId) fetchQueue() }
    socket.on('queue_update', handler)
    return () => socket.off('queue_update', handler)
  }, [socket, doctorId, fetchQueue])

  const myPosition = queue.find(item => item.patientId === user?._id)

  if (loading) return <PageLoader />

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Queue Tracker</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Track your queue position in real-time</p>
          </div>
          <Button onClick={() => fetchQueue(true)} loading={refreshing} icon={<RefreshCw className={\`h-4 w-4 \${refreshing ? 'animate-spin' : ''}\`} />}>
            Refresh
          </Button>
        </div>

        {myPosition && (
          <div className="glass-card rounded-2xl p-6 ring-2 ring-blue-500/20">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Your Position</h3>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white text-2xl font-bold shadow-lg shadow-blue-600/30">
                {myPosition.position}
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Token #{myPosition.tokenNumber}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Time Slot: {myPosition.timeSlot?.start} - {myPosition.timeSlot?.end}</p>
                <span className="inline-flex mt-1 rounded-lg px-2.5 py-0.5 text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20">
                  {myPosition.status}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Users className="h-4 w-4" />
            Current Queue ({queue.length} patient{queue.length !== 1 ? 's' : ''})
          </h3>
          {queue.length === 0 ? (
            <EmptyState icon={Users} title="No patients in queue" description="The queue is currently empty." />
          ) : (
            <QueueDisplay queue={queue} currentPatientId={user?._id} />
          )}
        </div>
      </div>
    </PageTransition>
  )
}
`,

  'src/pages/patient/VideoConsultPage.jsx': `import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Video, ArrowLeft, Phone, Calendar, Clock, User } from 'lucide-react'
import { Button } from 'antd'
import { PageLoader } from '@/components/common/PageLoader'
import { PageTransition } from '@/components/common/PageTransition'
import { VideoCall } from '@/components/video/VideoCall'
import { IncomingCallDialog } from '@/components/video/IncomingCallDialog'
import { useWebRTC } from '@/hooks/useWebRTC'
import { appointmentService } from '@/services/appointmentService'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function PatientVideoConsultPage() {
  const { appointmentId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [appointment, setAppointment] = useState(null)
  const { localStream, remoteStream, callState, incomingCall, isAudioMuted, isVideoMuted, startCall, acceptCall, rejectCall, endCall, toggleAudio, toggleVideo, setPendingIncomingCall } = useWebRTC()

  useEffect(() => { fetchAppointment() }, [appointmentId])

  useEffect(() => {
    try {
      const pending = sessionStorage.getItem('pendingCall')
      if (pending) { sessionStorage.removeItem('pendingCall'); const d = JSON.parse(pending); if (d.appointmentId === appointmentId) setPendingIncomingCall(d) }
    } catch {}
  }, [appointmentId, setPendingIncomingCall])

  const fetchAppointment = async () => {
    try {
      setLoading(true)
      const data = await appointmentService.getMyAppointments({ page: 1, limit: 100 })
      const apts = data.appointments || data || []
      setAppointment(apts.find(a => a._id === appointmentId) || null)
    } catch { toast.error('Failed to load appointment details') } finally { setLoading(false) }
  }

  const getDoctorUserId = () => appointment?.doctor?.userId?._id || appointment?.doctor?.userId
  const getDoctorName = () => appointment?.doctor?.userId?.name || 'Doctor'

  const handleStartCall = () => {
    if (!appointment) return
    const uid = getDoctorUserId()
    if (!uid) { toast.error('Unable to find doctor for this call'); return }
    startCall(uid, appointmentId)
  }

  if (loading) return <PageLoader />

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button shape="circle" icon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(-1)} />
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Video Consultation</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{appointment ? \`Dr. \${getDoctorName()}\` : \`Appointment: \${appointmentId}\`}</p>
          </div>
          {callState === 'connected' && <span className="ml-auto rounded-lg px-3 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">Connected</span>}
          {callState === 'calling' && <span className="ml-auto rounded-lg px-3 py-1 text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 animate-pulse">Calling...</span>}
        </div>

        <IncomingCallDialog callerName={incomingCall?.from || 'Doctor'} appointmentId={appointmentId} onAccept={acceptCall} onReject={rejectCall} open={callState === 'incoming'} />

        {callState === 'connected' || callState === 'calling' ? (
          <VideoCall localStream={localStream} remoteStream={remoteStream} callState={callState} onEndCall={() => { endCall(); toast.success('Call ended') }}
            isAudioMuted={isAudioMuted} isVideoMuted={isVideoMuted} onToggleAudio={toggleAudio} onToggleVideo={toggleVideo} />
        ) : (
          <div className="glass-card rounded-2xl p-8">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="glass rounded-2xl p-6"><Video className="h-12 w-12 text-blue-600 dark:text-blue-400" /></div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Ready for video consultation</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Start the call or wait for the doctor. Ensure camera and mic are enabled.</p>
              </div>
              <Button type="primary" size="large" onClick={handleStartCall} disabled={!appointment} icon={<Phone className="h-5 w-5" />}>Call Doctor</Button>
            </div>
          </div>
        )}

        {appointment && (
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Appointment Details</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-start gap-3"><User className="h-4 w-4 mt-0.5 text-slate-400" /><div><p className="text-sm text-slate-500 dark:text-slate-400">Doctor</p><p className="font-medium text-slate-900 dark:text-white">Dr. {getDoctorName()}</p>{appointment.doctor?.specialization && <p className="text-xs text-slate-400">{appointment.doctor.specialization}</p>}</div></div>
              <div className="flex items-start gap-3"><Calendar className="h-4 w-4 mt-0.5 text-slate-400" /><div><p className="text-sm text-slate-500 dark:text-slate-400">Date</p><p className="font-medium text-slate-900 dark:text-white">{appointment.date ? format(new Date(appointment.date), 'PPP') : 'N/A'}</p></div></div>
              <div className="flex items-start gap-3"><Clock className="h-4 w-4 mt-0.5 text-slate-400" /><div><p className="text-sm text-slate-500 dark:text-slate-400">Time Slot</p><p className="font-medium text-slate-900 dark:text-white">{appointment.timeSlot ? \`\${appointment.timeSlot.start} - \${appointment.timeSlot.end}\` : 'N/A'}</p></div></div>
              <div><p className="text-sm text-slate-500 dark:text-slate-400">Reason</p><p className="font-medium text-slate-900 dark:text-white">{appointment.reason || 'N/A'}</p></div>
            </div>
          </div>
        )}

        {callState === 'idle' && (
          <div className="glass-card rounded-2xl p-6">
            <h4 className="font-semibold text-slate-900 dark:text-white mb-2">Before your consultation</h4>
            <ul className="text-sm text-slate-500 dark:text-slate-400 space-y-1">
              <li>- Ensure stable internet connection</li>
              <li>- Allow camera and microphone access</li>
              <li>- Find a quiet, well-lit area</li>
              <li>- Have relevant medical documents ready</li>
            </ul>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
`,
};

for (const [relPath, content] of Object.entries(files)) {
  const filePath = path.join(base, relPath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Written:', filePath);
}

console.log('All patient files written successfully!');
