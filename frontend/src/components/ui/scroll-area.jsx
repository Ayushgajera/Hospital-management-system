import * as React from 'react'
import { cn } from '@/lib/utils'

const ScrollArea = React.forwardRef(({ className, children, ...props }, ref) => (
  <div ref={ref} className={cn('relative overflow-y-auto overflow-x-hidden', className)} {...props}>
    {children}
  </div>
))
ScrollArea.displayName = 'ScrollArea'

const ScrollBar = React.forwardRef(({ className, orientation = 'vertical', ...props }, ref) => (
  <div ref={ref} className={cn('hidden', className)} {...props} />
))
ScrollBar.displayName = 'ScrollBar'

export { ScrollArea, ScrollBar }
