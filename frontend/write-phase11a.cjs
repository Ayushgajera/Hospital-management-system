const fs = require('fs');
const path = require('path');

const files = {
  // ==================== COMMON PAGES ====================
  'src/pages/common/ChatPage.jsx': `import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageSquare, Search } from 'lucide-react'
import { Input, Tag, Spin } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import PageTransition from '@/components/common/PageTransition'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { useSocket } from '@/hooks/useSocket'
import { messageService } from '@/services/messageService'
import { ConversationList } from '@/components/chat/ConversationList'
import { ROLE_LABELS } from '@/constants/roles'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'

export default function ChatPage() {
  const navigate = useNavigate()
  const { socket } = useSocket()
  const [conversations, setConversations] = useState([])
  const [contacts, setContacts] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [contactsLoading, setContactsLoading] = useState(false)

  const fetchConversations = useCallback(async () => {
    try {
      const data = await messageService.getConversations()
      setConversations(data)
    } catch {
      // Silently fail
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchContacts = useCallback(async (query = '') => {
    try {
      setContactsLoading(true)
      const data = await messageService.getContacts({ query, limit: 12 })
      setContacts(data)
    } catch {
      setContacts([])
    } finally {
      setContactsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchConversations()
    fetchContacts('')
  }, [fetchConversations, fetchContacts])

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchContacts(searchQuery.trim())
    }, 250)
    return () => clearTimeout(timeout)
  }, [searchQuery, fetchContacts])

  useEffect(() => {
    if (!socket) return
    const handleNewMessage = () => {
      fetchConversations()
    }
    socket.on('new_message', handleNewMessage)
    return () => {
      socket.off('new_message', handleNewMessage)
    }
  }, [socket, fetchConversations])

  const handleSelectConversation = (userId) => {
    navigate(\`/chat/\${userId}\`)
  }

  if (loading) {
    return <PageLoader />
  }

  return (
    <PageTransition>
      <div className="flex h-full flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Chat</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Your conversations</p>
        </div>

        <motion.div variants={cardHover} whileHover="hover" className="glass-card rounded-2xl p-5">
          <div className="mb-3 flex items-center gap-2">
            <Search className="text-slate-400 h-4 w-4" />
            <h2 className="text-base font-semibold text-slate-800 dark:text-white">Start new conversation</h2>
          </div>
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or email"
            prefix={<SearchOutlined className="text-slate-400" />}
            className="mb-3"
            size="large"
          />

          <div className="space-y-2">
            {contactsLoading ? (
              <div className="flex justify-center py-4"><Spin size="small" /></div>
            ) : contacts.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-sm">No users found.</p>
            ) : (
              <AnimatedList>
                {contacts.map((contact) => (
                  <AnimatedListItem key={contact._id}>
                    <button
                      type="button"
                      onClick={() => handleSelectConversation(contact._id)}
                      className="flex w-full items-center justify-between rounded-xl p-3 text-left transition-all hover:bg-white/60 dark:hover:bg-slate-700/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800 dark:text-white">{contact.name}</p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">{contact.email}</p>
                      </div>
                      <Tag color="blue">{ROLE_LABELS[contact.role] || contact.role}</Tag>
                    </button>
                  </AnimatedListItem>
                ))}
              </AnimatedList>
            )}
          </div>
        </motion.div>

        <div className="glass-card rounded-2xl flex-1 overflow-hidden">
          {conversations.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No conversations yet"
              description="Start a conversation with a doctor or patient to see it here."
            />
          ) : (
            <ConversationList
              conversations={conversations}
              onSelectConversation={handleSelectConversation}
            />
          )}
        </div>
      </div>
    </PageTransition>
  )
}
`,

  'src/pages/common/ConversationPage.jsx': `import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { PageLoader } from '@/components/common/PageLoader'
import PageTransition from '@/components/common/PageTransition'
import { useAuth } from '@/hooks/useAuth'
import { useSocket } from '@/hooks/useSocket'
import { messageService } from '@/services/messageService'
import { MessageBubble } from '@/components/chat/MessageBubble'
import { ChatInput } from '@/components/chat/ChatInput'
import { TypingIndicator } from '@/components/chat/TypingIndicator'

export default function ConversationPage() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { socket } = useSocket()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [participantName, setParticipantName] = useState('')
  const messagesEndRef = useRef(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const fetchMessages = useCallback(async () => {
    try {
      setLoading(true)
      const data = await messageService.getMessages(userId)
      const msgs = data?.messages || []
      setMessages(msgs)

      if (msgs.length > 0) {
        const firstMsg = msgs[0]
        if (firstMsg.sender?._id === userId) {
          setParticipantName(firstMsg.sender?.name || 'Unknown')
        } else if (firstMsg.receiver?._id === userId) {
          setParticipantName(firstMsg.receiver?.name || 'Unknown')
        }
      } else {
        try {
          const participant = await messageService.getContactById(userId)
          setParticipantName(participant?.name || 'Unknown')
        } catch {
          setParticipantName('Unknown')
        }
      }

      await messageService.markConversationAsSeen(userId)
    } catch {
      // Silently fail
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  useEffect(() => {
    if (!socket) return

    const handleNewMessage = (message) => {
      const senderId = message?.sender?._id || message?.senderId
      const receiverId = message?.receiver?._id || message?.receiverId
      const isInCurrentConversation = senderId === userId || receiverId === userId
      if (!isInCurrentConversation) return

      setMessages((prev) => {
        if (prev.some((msg) => msg._id === message._id)) return prev
        return [...prev, message]
      })

      if (senderId === userId) {
        messageService.markConversationAsSeen(userId).catch(() => {})
      }
    }

    const handleUserTyping = (data) => {
      if (data.senderId === userId || data.userId === userId) setIsTyping(true)
    }

    const handleUserStopTyping = (data) => {
      if (data.senderId === userId || data.userId === userId) setIsTyping(false)
    }

    const handleMessageSeen = (data) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === data.messageId ? { ...msg, isSeen: true } : msg
        )
      )
    }

    socket.on('new_message', handleNewMessage)
    socket.on('user_typing', handleUserTyping)
    socket.on('user_stop_typing', handleUserStopTyping)
    socket.on('message_seen', handleMessageSeen)

    return () => {
      socket.off('new_message', handleNewMessage)
      socket.off('user_typing', handleUserTyping)
      socket.off('user_stop_typing', handleUserStopTyping)
      socket.off('message_seen', handleMessageSeen)
    }
  }, [socket, userId])

  const handleSendMessage = async (content) => {
    try {
      const newMessage = await messageService.sendMessage(userId, content)
      setMessages((prev) => {
        if (prev.some((msg) => msg._id === newMessage._id)) return prev
        return [...prev, newMessage]
      })
    } catch {
      // Silently fail
    }
  }

  const handleTyping = useCallback(() => {
    if (!socket) return
    socket.emit('typing', { receiverId: userId })
  }, [socket, userId])

  const handleStopTyping = useCallback(() => {
    if (!socket) return
    socket.emit('stop_typing', { receiverId: userId })
  }, [socket, userId])

  useEffect(() => {
    return () => {
      handleStopTyping()
    }
  }, [handleStopTyping])

  if (loading) {
    return <PageLoader />
  }

  return (
    <PageTransition>
      <div className="flex h-full flex-col gap-4">
        <div className="flex items-center gap-3">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/chat')}
            className="flex items-center justify-center"
          />
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
              {participantName || 'Conversation'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Chat messages</p>
          </div>
        </div>

        <div className="glass-card rounded-2xl flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <MessageBubble
                  key={message._id}
                  message={message}
                  isOwn={
                    message.sender?._id === user?._id ||
                    message.senderId === user?._id
                  }
                />
              ))}
              {isTyping && <TypingIndicator userName={participantName || 'User'} />}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="border-t border-white/20 dark:border-slate-700/50 p-4">
            <ChatInput
              onSend={handleSendMessage}
              onTyping={handleTyping}
              onStopTyping={handleStopTyping}
            />
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
`,

  'src/pages/common/NotificationsPage.jsx': `import { useEffect, useContext } from 'react'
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
`,

  // ==================== CHAT COMPONENTS ====================
  'src/components/chat/ChatInput.jsx': `import { useState, useRef, useCallback } from 'react'
import { Send } from 'lucide-react'
import { Input, Button } from 'antd'
import { SendOutlined } from '@ant-design/icons'

export function ChatInput({ onSend, onTyping, onStopTyping, disabled }) {
  const [text, setText] = useState('')
  const typingTimeoutRef = useRef(null)

  const handleStopTyping = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = null
    }
    onStopTyping?.()
  }, [onStopTyping])

  const handleChange = useCallback((e) => {
    setText(e.target.value)
    onTyping?.()
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = setTimeout(() => {
      handleStopTyping()
    }, 2000)
  }, [onTyping, handleStopTyping])

  const handleSubmit = useCallback((e) => {
    e?.preventDefault()
    if (!text.trim() || disabled) return
    onSend(text.trim())
    setText('')
    handleStopTyping()
  }, [text, disabled, onSend, handleStopTyping])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }, [handleSubmit])

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <Input
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Type a message..."
        disabled={disabled}
        className="flex-1"
        size="large"
      />
      <Button
        type="primary"
        htmlType="submit"
        disabled={!text.trim() || disabled}
        icon={<SendOutlined />}
        size="large"
        shape="circle"
      />
    </form>
  )
}
`,

  'src/components/chat/ConversationList.jsx': `import { Tag } from 'antd'
import { cn } from '@/lib/utils'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'

function formatRelativeTime(dateString) {
  if (!dateString) return ''
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now - date
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return 'now'
  if (diffMin < 60) return \`\${diffMin}m\`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return \`\${diffHr}h\`
  const diffDay = Math.floor(diffHr / 24)
  return \`\${diffDay}d\`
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
`,

  'src/components/chat/MessageBubble.jsx': `import { cn } from '@/lib/utils'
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
`,

  'src/components/chat/TypingIndicator.jsx': `import { motion } from 'framer-motion'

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
`,

  // ==================== NOTIFICATION COMPONENTS ====================
  'src/components/notifications/NotificationBell.jsx': `import { useContext } from 'react'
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
`,

  'src/components/notifications/NotificationItem.jsx': `import { Calendar, TestTube, FileText, AlertTriangle, ShieldCheck, Package, Bell, Trash2, CheckCircle } from 'lucide-react'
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
  if (diffMin < 60) return \`\${diffMin}m ago\`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return \`\${diffHr}h ago\`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 7) return \`\${diffDay}d ago\`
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
`,
};

let count = 0;
for (const [filePath, content] of Object.entries(files)) {
  const fullPath = path.join(__dirname, 'src', '..', filePath);
  const dir = path.dirname(fullPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  count++;
  console.log('Wrote:', filePath);
}
console.log('\\nDone! Wrote', count, 'files.');
