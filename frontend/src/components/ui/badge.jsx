import { cn } from '@/lib/utils'

function Badge({ className, variant = 'default', children, ...props }) {
  const variantClasses = {
    default: 'bg-primary/10 text-primary border-primary/20',
    secondary: 'bg-secondary text-secondary-foreground border-secondary',
    destructive: 'bg-destructive/10 text-destructive border-destructive/20',
    outline: 'text-foreground border-border bg-transparent',
    success: 'bg-success/10 text-success border-success/20',
    warning: 'bg-warning/10 text-warning border-warning/20',
  }
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
        variantClasses[variant] || variantClasses.default,
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const badgeVariants = () => ''

export { Badge, badgeVariants }
