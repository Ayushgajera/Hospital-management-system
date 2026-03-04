import { Switch as AntSwitch } from 'antd'
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

const Switch = forwardRef(({ className, checked, onCheckedChange, disabled, ...props }, ref) => (
  <AntSwitch
    ref={ref}
    checked={checked}
    onChange={onCheckedChange}
    disabled={disabled}
    className={cn('', className)}
    {...props}
  />
))
Switch.displayName = 'Switch'

export { Switch }
