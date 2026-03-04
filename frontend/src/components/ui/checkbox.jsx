import { Checkbox as AntCheckbox } from 'antd'
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

const Checkbox = forwardRef(({ className, checked, onCheckedChange, disabled, ...props }, ref) => (
  <AntCheckbox
    ref={ref}
    checked={checked}
    onChange={(e) => onCheckedChange?.(e.target.checked)}
    disabled={disabled}
    className={cn('', className)}
    {...props}
  />
))
Checkbox.displayName = 'Checkbox'

export { Checkbox }
