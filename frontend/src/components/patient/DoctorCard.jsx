import { Button } from 'antd'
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
            <span className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-semibold border ${doctor.isAvailable ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20'}`}>
              {doctor.isAvailable ? 'Available' : 'Unavailable'}
            </span>
            <Button size="small" type="primary" onClick={() => navigate(`/patient/book/${doctor._id}`)}>
              Book Now
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
