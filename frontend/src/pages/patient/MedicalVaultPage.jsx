import { useState, useEffect, useCallback } from 'react'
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
    const doctorName = record.doctor?.name ? `Dr. ${record.doctor.name}` : 'Unknown Doctor'
    const typeLabel = isPrescription ? 'Prescription' : isLabReport ? 'Lab Report' : record.recordType || 'Record'
    return { id: record._id, icon, variant, date: formatDate(record.recordDate || record.createdAt), title: typeLabel, description: `By ${doctorName}` }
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
