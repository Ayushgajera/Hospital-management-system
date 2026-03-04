import { Tag } from 'antd'
import { cn } from '@/lib/utils'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'

function formatRelativeTime(dateString) {
  if (!dateString) return ''
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now - date
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return 'now'
  if (diffMin < 60) return `${diffMin}m`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h`
  const diffDay = Math.floor(diffHr / 24)
  return `${diffDay}d`
}

export function ConversationList({ conversations, activeUserId, onSelectConversation }) {
  if (!conversations?.length) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-slate-500 dark:text-slate-400">
        No conversations yet
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-12rem)] overflow-y-auto">
      <AnimatedList className="space-y-1 p-2">
        {conversations.map((conv) => {
          const isActive = conv.participant?._id === activeUserId
          const lastMsg = conv.lastMessage
          const preview = lastMsg?.content?.length > 40
            ? lastMsg.content.slice(0, 40) + '...'
            : lastMsg?.content || 'No messages yet'

          return (
            <AnimatedListItem key={conv.conversationId}>
              <button
                onClick={() => onSelectConversation(conv.participant?._id)}
                className={cn(
                  'w-full flex items-center gap-3 rounded-xl p-3 text-left transition-all hover:bg-white/60 dark:hover:bg-slate-700/40',
                  isActive && 'bg-white/60 dark:bg-slate-700/40'
                )}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white text-sm font-bold">
                  {conv.participant?.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium truncate text-slate-800 dark:text-white">
                      {conv.participant?.name || 'Unknown'}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                      {formatRelativeTime(lastMsg?.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{preview}</p>
                    {conv.unreadCount > 0 && (
                      <span className="h-5 min-w-5 flex items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white px-1.5 shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </AnimatedListItem>
          )
        })}
      </AnimatedList>
    </div>
  )
}
