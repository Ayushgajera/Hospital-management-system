import { motion } from 'framer-motion'
import { pageTransition } from '@/config/motionVariants'

export function PageTransition({ children, className }) {
  return (
    <motion.div
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      exit={pageTransition.exit}
      transition={pageTransition.transition}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default PageTransition
