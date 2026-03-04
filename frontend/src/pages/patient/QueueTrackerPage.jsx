import { useState, useEffect, useCallback } from 'react'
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
          <Button onClick={() => fetchQueue(true)} loading={refreshing} icon={<RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />}>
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
