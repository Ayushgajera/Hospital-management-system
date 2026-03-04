import { Skeleton } from 'antd'
import { motion } from 'framer-motion'
import { fadeIn } from '@/config/motionVariants'

export function PageLoader() {
  return (
    <motion.div {...fadeIn} className="space-y-6">
      <Skeleton.Input active size="large" style={{ width: 200 }} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card rounded-2xl p-6 space-y-3">
            <Skeleton.Input active size="small" style={{ width: 100 }} />
            <Skeleton.Input active size="large" style={{ width: 60 }} />
            <Skeleton.Input active size="small" style={{ width: 140 }} />
          </div>
        ))}
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200/60 dark:border-white/[0.06]">
          <Skeleton.Input active style={{ width: 250 }} />
        </div>
        <div className="p-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton active key={i} paragraph={false} />
          ))}
        </div>
      </div>
    </motion.div>
  )
}
