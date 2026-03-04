import { Button } from 'antd'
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
            <a href={`/patient/video/${appointment._id}`}>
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
