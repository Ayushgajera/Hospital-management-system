import { StatusBadge } from '@/components/common/StatusBadge'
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
