import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { Badge } from 'antd'
import { NotificationContext } from '@/contexts/NotificationContext'

export function NotificationBell() {
  const { unreadCount } = useContext(NotificationContext)
  const navigate = useNavigate()

  return (
    <Badge count={unreadCount} size="small" overflowCount={99}>
      <button
        onClick={() => navigate('/notifications')}
        className="flex items-center justify-center h-9 w-9 rounded-lg transition-all hover:bg-white/40 dark:hover:bg-slate-700/40 text-slate-600 dark:text-slate-300"
      >
        <Bell className="h-5 w-5" />
      </button>
    </Badge>
  )
}
