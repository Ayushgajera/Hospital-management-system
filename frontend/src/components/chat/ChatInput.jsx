import { useState, useRef, useCallback } from 'react'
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
