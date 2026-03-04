import { useState, useEffect, useRef, useCallback } from 'react'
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
