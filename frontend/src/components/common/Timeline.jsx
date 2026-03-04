import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { staggerContainer, staggerItem } from '@/config/motionVariants'

const variantColors = {
  default: 'bg-blue-500 border-blue-500 shadow-blue-500/30',
  success: 'bg-emerald-500 border-emerald-500 shadow-emerald-500/30',
  warning: 'bg-amber-500 border-amber-500 shadow-amber-500/30',
  destructive: 'bg-red-500 border-red-500 shadow-red-500/30',
}

export function Timeline({ items }) {
  if (!items?.length) return null

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="relative space-y-0"
    >
      {items.map((item, index) => (
        <motion.div
          key={item.id ?? index}
          variants={staggerItem}
          className="relative flex gap-4 pb-8 last:pb-0"
        >
          {index < items.length - 1 && (
            <div className="absolute left-[11px] top-6 h-full w-0.5 bg-slate-200 dark:bg-slate-700" />
          )}

          <div className="relative z-10 flex-shrink-0">
            {item.icon ? (
              <div className={cn(
                'flex h-6 w-6 items-center justify-center rounded-full text-white shadow-lg',
                variantColors[item.variant || 'default']
              )}>
                <item.icon className="h-3 w-3" />
              </div>
            ) : (
              <div className={cn(
                'mt-1 h-3 w-3 rounded-full border-2 shadow-sm',
                variantColors[item.variant || 'default']
              )} />
            )}
          </div>

          <div className="flex-1 min-w-0">
            {item.date && (
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-0.5 font-medium">{item.date}</p>
            )}
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{item.title}</p>
            {item.description && (
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{item.description}</p>
            )}
            {item.content && (
              <div className="mt-2">{item.content}</div>
            )}
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}
