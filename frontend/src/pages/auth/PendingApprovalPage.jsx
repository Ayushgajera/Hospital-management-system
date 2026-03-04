import { Link } from 'react-router-dom'
import { PageTransition } from '@/components/common/PageTransition'
import { Button } from 'antd'
import { Clock } from 'lucide-react'
import { motion } from 'framer-motion'

export default function PendingApprovalPage() {
  return (
    <PageTransition>
      <div className="glass-card rounded-2xl p-8 text-center">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-500/10"
        >
          <Clock className="h-8 w-8 text-amber-500" />
        </motion.div>

        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Application Under Review</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Your registration is being reviewed by the admin team
        </p>

        <div className="mt-6 glass rounded-xl p-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You will be notified via email once your application has been approved.
            This usually takes 1-2 business days.
          </p>
        </div>

        <div className="mt-6">
          <Link to="/login">
            <Button size="large">Back to Login</Button>
          </Link>
        </div>
      </div>
    </PageTransition>
  )
}
