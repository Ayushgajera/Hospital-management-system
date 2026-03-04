import { Divider } from 'antd'
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

const Separator = forwardRef(({ className, orientation = 'horizontal', decorative = true, ...props }, ref) => (
  <Divider
    ref={ref}
    type={orientation === 'horizontal' ? 'horizontal' : 'vertical'}
    className={cn('!my-2', className)}
    {...props}
  />
))
Separator.displayName = 'Separator'

export { Separator }
