import { Tooltip as AntTooltip } from 'antd'
import { cn } from '@/lib/utils'

function TooltipProvider({ children }) {
  return children
}

function Tooltip({ children }) {
  return children
}

function TooltipTrigger({ children, asChild, ...props }) {
  return <span {...props}>{children}</span>
}

function TooltipContent({ children, sideOffset, className, ...props }) {
  return <span className={cn('', className)} {...props}>{children}</span>
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
