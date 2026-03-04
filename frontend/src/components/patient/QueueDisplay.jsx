import { cn } from '@/lib/utils'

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
                  {isCurrentUser ? 'You' : item.patientName || `Patient #${item.tokenNumber}`}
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
