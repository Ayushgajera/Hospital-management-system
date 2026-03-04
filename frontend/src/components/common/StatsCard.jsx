import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'
import { TrendingUp, TrendingDown } from 'lucide-react'

export function StatsCard({ title, value, icon: Icon, description, trend, className }) {
  return (
    <motion.div
      {...cardHover}
      className={cn('glass-card rounded-2xl p-6', className)}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        {Icon && (
          <div className="glass rounded-xl p-2.5">
            <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
        )}
      </div>
      <div className="mt-3">
        <p className="text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
        {(trend != null || description) && (
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            {trend != null && (
              <span className={cn(
                'flex items-center font-semibold px-1.5 py-0.5 rounded-md',
                trend >= 0
                  ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10'
                  : 'text-red-700 bg-red-50 dark:text-red-400 dark:bg-red-500/10'
              )}>
                {trend >= 0 ? <TrendingUp className="mr-0.5 h-3 w-3" /> : <TrendingDown className="mr-0.5 h-3 w-3" />}
                {Math.abs(trend)}%
              </span>
            )}
            {description && <span className="text-slate-500 dark:text-slate-400">{description}</span>}
          </div>
        )}
      </div>
    </motion.div>
  )
}
