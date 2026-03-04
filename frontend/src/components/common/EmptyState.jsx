import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { fadeIn } from '@/config/motionVariants'

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <motion.div
      {...fadeIn}
      className={cn('flex flex-col items-center justify-center py-16 text-center', className)}
    >
      {Icon && (
        <div className="glass rounded-2xl p-5 mb-5">
          <Icon className="h-10 w-10 text-slate-400 dark:text-slate-500" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  )
}
