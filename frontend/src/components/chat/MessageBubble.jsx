import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'
import { motion } from 'framer-motion'

function formatTime(dateString) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

export function MessageBubble({ message, isOwn }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn('flex mb-3', isOwn ? 'justify-end' : 'justify-start')}
    >
      <div className={cn('max-w-[75%]')}>
        {!isOwn && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 ml-1">
            {message.sender?.name || 'Unknown'}
          </p>
        )}
        <div
          className={cn(
            'rounded-2xl px-4 py-2 backdrop-blur-sm',
            isOwn
              ? 'bg-blue-600 text-white rounded-br-sm'
              : 'bg-white/60 dark:bg-slate-700/60 text-slate-800 dark:text-white rounded-bl-sm border border-white/30 dark:border-slate-600/30'
          )}
        >
          <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <div className={cn('flex items-center gap-1 mt-1', isOwn ? 'justify-end mr-1' : 'ml-1')}>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">
            {formatTime(message.createdAt)}
          </span>
          {isOwn && message.isSeen && (
            <Check className="h-3 w-3 text-blue-400" />
          )}
        </div>
      </div>
    </motion.div>
  )
}
