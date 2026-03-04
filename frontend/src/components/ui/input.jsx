import { Input as AntInput } from 'antd'
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

const Input = forwardRef(({ className, type, ...props }, ref) => {
  if (type === 'password') {
    return <AntInput.Password ref={ref} className={cn('', className)} {...props} />
  }
  return <AntInput ref={ref} type={type} className={cn('', className)} {...props} />
})
Input.displayName = 'Input'

export { Input }
