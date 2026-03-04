import { useEffect, useContext } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { Button, Tag } from 'antd'
import { CheckOutlined } from '@ant-design/icons'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import PageTransition from '@/components/common/PageTransition'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { NotificationContext } from '@/contexts/NotificationContext'
import { NotificationItem } from '@/components/notifications/NotificationItem'

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    fetchNotifications,
    markAsRead,
    markAllRead,
    deleteNotification,
  } = useContext(NotificationContext)

  const loading = notifications === null

  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  if (loading) {
    return <PageLoader />
  }

  return (
    <PageTransition>
      <div className="flex h-full flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Notifications</h1>
            {unreadCount > 0 && (
              <Tag color="blue" className="text-sm">{unreadCount}</Tag>
            )}
          </div>
          {unreadCount > 0 && (
            <Button type="default" icon={<CheckOutlined />} onClick={markAllRead}>
              Mark all as read
            </Button>
          )}
        </div>

        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="You're all caught up! New notifications will appear here."
          />
        ) : (
          <AnimatedList>
            {notifications.map((notification) => (
              <AnimatedListItem key={notification._id}>
                <NotificationItem
                  notification={notification}
                  onMarkRead={markAsRead}
                  onDelete={deleteNotification}
                />
              </AnimatedListItem>
            ))}
          </AnimatedList>
        )}
      </div>
    </PageTransition>
  )
}
