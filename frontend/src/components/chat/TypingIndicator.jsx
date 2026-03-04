import { motion } from 'framer-motion'

export function TypingIndicator({ userName }) {
  return (
    <div className="flex items-center gap-2 px-3 py-1">
      <span className="text-xs text-slate-500 dark:text-slate-400">{userName} is typing</span>
      <span className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-blue-500"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </span>
    </div>
  )
}
