import { useState, useEffect } from 'react'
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
