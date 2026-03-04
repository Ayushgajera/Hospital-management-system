import { Input } from 'antd'
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

const { TextArea: AntTextArea } = Input

const Textarea = forwardRef(({ className, ...props }, ref) => (
  <AntTextArea
    ref={ref}
    className={cn('', className)}
    autoSize={{ minRows: 3 }}
    {...props}
  />
))
Textarea.displayName = 'Textarea'

export { Textarea }
