import { useState, useEffect, useRef } from 'react'
import { Input } from 'antd'
import { SearchOutlined, CloseCircleFilled } from '@ant-design/icons'
import { cn } from '@/lib/utils'

export function SearchInput({ value = '', onChange, placeholder = 'Search...', delay = 300, className }) {
  const [internal, setInternal] = useState(value)
  const timerRef = useRef(null)

  useEffect(() => {
    setInternal(value)
  }, [value])

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      if (internal !== value) {
        onChange?.(internal)
      }
    }, delay)
    return () => clearTimeout(timerRef.current)
  }, [internal, delay])

  return (
    <Input
      placeholder={placeholder}
      prefix={<SearchOutlined className="text-slate-400" />}
      value={internal}
      onChange={(e) => setInternal(e.target.value)}
      allowClear
      className={cn('', className)}
    />
  )
}
