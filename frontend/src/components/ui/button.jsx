import { Button as AntButton } from 'antd'
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

const Button = forwardRef(({ className, variant = 'default', size, asChild = false, children, ...props }, ref) => {
  const typeMap = {
    default: 'primary',
    destructive: 'primary',
    outline: 'default',
    secondary: 'default',
    ghost: 'text',
    link: 'link',
  }
  const sizeMap = { default: 'middle', sm: 'small', lg: 'large', icon: 'middle' }

  return (
    <AntButton
      ref={ref}
      type={typeMap[variant] || 'primary'}
      danger={variant === 'destructive'}
      size={sizeMap[size] || 'middle'}
      shape={size === 'icon' ? 'circle' : undefined}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200',
        variant === 'outline' && '!bg-transparent !border-border hover:!bg-accent',
        variant === 'secondary' && '!bg-secondary !text-secondary-foreground hover:!bg-secondary/80',
        variant === 'ghost' && '!bg-transparent !border-none !shadow-none hover:!bg-accent',
        className
      )}
      {...props}
    >
      {children}
    </AntButton>
  )
})
Button.displayName = 'Button'
const buttonVariants = () => ''
export { Button, buttonVariants }
