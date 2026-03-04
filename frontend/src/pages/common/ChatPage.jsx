import { useState, useEffect, useCallback } from 'react'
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
    navigate(`/chat/${userId}`)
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
