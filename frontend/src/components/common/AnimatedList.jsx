import { motion } from 'framer-motion'
import { staggerContainer, staggerItem } from '@/config/motionVariants'

export function AnimatedList({ children, className }) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function AnimatedListItem({ children, className }) {
  return (
    <motion.div variants={staggerItem} className={className}>
      {children}
    </motion.div>
  )
}
