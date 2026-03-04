import { useState } from 'react'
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
