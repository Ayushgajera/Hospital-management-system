import { StatusBadge } from '@/components/common/StatusBadge'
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
