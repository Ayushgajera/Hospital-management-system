import { Calendar, TestTube, FileText, AlertTriangle, ShieldCheck, Package, Bell, Trash2, CheckCircle } from 'lucide-react'
import { Button } from 'antd'
import { CheckOutlined, DeleteOutlined } from '@ant-design/icons'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'

const TYPE_ICONS = {
  appointment: Calendar,
  lab_report: TestTube,
  prescription: FileText,
  emergency: AlertTriangle,
  verification: ShieldCheck,
  inventory: Package,
  general: Bell,
}

function formatRelativeTime(dateString) {
  if (!dateString) return ''
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now - date
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return 'just now'
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 7) return `${diffDay}d ago`
  return date.toLocaleDateString()
}

export function NotificationItem({ notification, onMarkRead, onDelete }) {
  const Icon = TYPE_ICONS[notification.type] || Bell

  return (
    <motion.div variants={cardHover} whileHover="hover">
      <div className={cn(
        'glass-card rounded-2xl transition-all',
        !notification.isRead && 'border-l-4 border-l-blue-500 bg-blue-500/5'
      )}>
        <div className="p-4 flex items-start gap-3">
          <div className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
            !notification.isRead ? 'bg-blue-500/10 text-blue-500' : 'bg-slate-100 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400'
          )}>
            <Icon className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className={cn('text-sm text-slate-800 dark:text-white', !notification.isRead && 'font-semibold')}>{notification.title}</p>
              <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                {formatRelativeTime(notification.createdAt)}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{notification.message}</p>
            {notification.sender?.name && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">From: {notification.sender.name}</p>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {!notification.isRead && onMarkRead && (
              <Button
                type="text"
                size="small"
                icon={<CheckOutlined />}
                onClick={() => onMarkRead(notification._id)}
                title="Mark as read"
                className="text-slate-500 hover:text-blue-500"
              />
            )}
            {onDelete && (
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={() => onDelete(notification._id)}
                title="Delete"
              />
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
