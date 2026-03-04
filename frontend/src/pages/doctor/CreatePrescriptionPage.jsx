import { useState, useCallback } from 'react'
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
