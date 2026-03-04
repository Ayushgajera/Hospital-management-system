import { useState, useEffect, useCallback, useRef } from 'react'
import { useSocket } from '@/hooks/useSocket'
import { useAuth } from '@/hooks/useAuth'
import { messageService } from '@/services/messageService'

export function useChat(partnerId) {
  const { socket } = useSocket()
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [typingUsers, setTypingUsers] = useState(new Set())
  const typingTimeoutRef = useRef(null)

  const fetchMessages = useCallback(async (page = 1) => {
    if (!partnerId) return
    try {
      setLoading(true)
      const data = await messageService.getMessages(partnerId, page)
      setMessages(data?.messages || [])
      return data
    } finally {
      setLoading(false)
    }
  }, [partnerId])

  const sendMessage = useCallback(async (content) => {
    if (!partnerId || !content.trim()) return
    const msg = await messageService.sendMessage(partnerId, content)
    setMessages((prev) => [...prev, msg])
    socket?.emit('send_message', {
      receiverId: partnerId,
      content,
      messageType: 'text',
      _id: msg._id,
    })
    return msg
  }, [partnerId, socket])

  const markSeen = useCallback(async (messageId, senderId) => {
    await messageService.markAsSeen(messageId)
    socket?.emit('mark_seen', { messageId, senderId })
  }, [socket])

  const emitTyping = useCallback((receiverId) => {
    socket?.emit('typing', { receiverId })
  }, [socket])

  const emitStopTyping = useCallback((receiverId) => {
    socket?.emit('stop_typing', { receiverId })
  }, [socket])

  useEffect(() => {
    if (!socket || !partnerId) return

    const handleNewMessage = (data) => {
      if (data.senderId === partnerId) {
        setMessages((prev) => [...prev, data])
      }
    }

    const handleTyping = ({ senderId }) => {
      if (senderId === partnerId) {
        setTypingUsers((prev) => new Set([...prev, senderId]))
      }
    }

    const handleStopTyping = ({ senderId }) => {
      if (senderId === partnerId) {
        setTypingUsers((prev) => {
          const next = new Set(prev)
          next.delete(senderId)
          return next
        })
      }
    }

    const handleMessageSeen = ({ messageId }) => {
      setMessages((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, isSeen: true } : m))
      )
    }

    socket.on('new_message', handleNewMessage)
    socket.on('user_typing', handleTyping)
    socket.on('user_stop_typing', handleStopTyping)
    socket.on('message_seen', handleMessageSeen)

    return () => {
      socket.off('new_message', handleNewMessage)
      socket.off('user_typing', handleTyping)
      socket.off('user_stop_typing', handleStopTyping)
      socket.off('message_seen', handleMessageSeen)
    }
  }, [socket, partnerId])

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    }
  }, [])

  return {
    messages,
    loading,
    typingUsers,
    fetchMessages,
    sendMessage,
    markSeen,
    emitTyping,
    emitStopTyping,
    currentUserId: user?._id,
  }
}
