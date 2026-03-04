const fs = require('fs');
const path = require('path');

const dir = 'c:/Users/hp/Desktop/Hospital-Management-System/frontend/src/components/ui';

const files = {};

files['button.jsx'] = `import { Button as AntButton } from 'antd'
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
`;

files['card.jsx'] = `import * as React from 'react'
import { cn } from '@/lib/utils'

const Card = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('glass-card p-0 rounded-2xl', className)} {...props} />
))
Card.displayName = 'Card'

const CardHeader = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />
))
CardHeader.displayName = 'CardHeader'

const CardTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h3 ref={ref} className={cn('text-xl font-semibold leading-none tracking-tight', className)} {...props} />
))
CardTitle.displayName = 'CardTitle'

const CardDescription = React.forwardRef(({ className, ...props }, ref) => (
  <p ref={ref} className={cn('text-sm text-muted-foreground', className)} {...props} />
))
CardDescription.displayName = 'CardDescription'

const CardContent = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('p-6 pt-0', className)} {...props} />
))
CardContent.displayName = 'CardContent'

const CardFooter = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex items-center p-6 pt-0', className)} {...props} />
))
CardFooter.displayName = 'CardFooter'

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
`;

files['dialog.jsx'] = `import { Modal } from 'antd'
import { cn } from '@/lib/utils'
import { createContext, useContext } from 'react'

const DialogContext = createContext({})

function Dialog({ open, onOpenChange, children }) {
  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      {children}
    </DialogContext.Provider>
  )
}

function DialogTrigger({ children, asChild, ...props }) {
  const { onOpenChange } = useContext(DialogContext)
  return <span onClick={() => onOpenChange?.(true)} className="cursor-pointer" {...props}>{children}</span>
}

function DialogContent({ className, children, ...props }) {
  const { open, onOpenChange } = useContext(DialogContext)
  return (
    <Modal
      open={open}
      onCancel={() => onOpenChange?.(false)}
      footer={null}
      closable={true}
      centered
      title={undefined}
      className={cn('', className)}
      {...props}
    >
      {children}
    </Modal>
  )
}

function DialogHeader({ className, children, ...props }) {
  return <div className={cn('flex flex-col space-y-1.5 text-center sm:text-left mb-4', className)} {...props}>{children}</div>
}

function DialogFooter({ className, children, ...props }) {
  return <div className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 pt-4', className)} {...props}>{children}</div>
}

function DialogTitle({ className, children, ...props }) {
  return <h3 className={cn('text-lg font-semibold leading-none tracking-tight', className)} {...props}>{children}</h3>
}

function DialogDescription({ className, children, ...props }) {
  return <p className={cn('text-sm text-muted-foreground', className)} {...props}>{children}</p>
}

function DialogClose({ children, ...props }) {
  const { onOpenChange } = useContext(DialogContext)
  return <span onClick={() => onOpenChange?.(false)} className="cursor-pointer" {...props}>{children}</span>
}

function DialogPortal({ children }) { return children }
function DialogOverlay() { return null }

export { Dialog, DialogPortal, DialogOverlay, DialogClose, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription }
`;

files['input.jsx'] = `import { Input as AntInput } from 'antd'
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
`;

files['select.jsx'] = `import { Select as AntSelect } from 'antd'
import { cn } from '@/lib/utils'
import { createContext, useContext, Children, isValidElement } from 'react'

const SelectCtx = createContext({})

function Select({ value, onValueChange, defaultValue, children, disabled }) {
  return (
    <SelectCtx.Provider value={{ value: value || undefined, onValueChange, defaultValue, disabled }}>
      {children}
    </SelectCtx.Provider>
  )
}

function SelectTrigger({ children, className }) {
  const ctx = useContext(SelectCtx)
  let placeholder = ''
  Children.forEach(children, child => {
    if (isValidElement(child) && child.type === SelectValue) {
      placeholder = child.props.placeholder || ''
    }
  })
  return (
    <SelectCtx.Provider value={{ ...ctx, placeholder, triggerClassName: className }}>
      {children}
    </SelectCtx.Provider>
  )
}

function SelectValue({ placeholder }) {
  return null
}

function SelectContent({ children }) {
  const ctx = useContext(SelectCtx)
  const items = []
  const extractItems = (ch) => {
    Children.forEach(ch, child => {
      if (!isValidElement(child)) return
      if (child.type === SelectItem) {
        items.push({ value: child.props.value, label: child.props.children })
      }
      if (child.props && child.props.children) {
        extractItems(child.props.children)
      }
    })
  }
  extractItems(children)

  return (
    <AntSelect
      value={ctx.value}
      defaultValue={ctx.defaultValue}
      onChange={ctx.onValueChange}
      disabled={ctx.disabled}
      placeholder={ctx.placeholder}
      className={cn('w-full', ctx.triggerClassName)}
      options={items}
    />
  )
}

function SelectItem({ value, children }) {
  return null
}

function SelectGroup({ children }) { return children }
function SelectLabel({ children }) { return null }
function SelectSeparator() { return null }
function SelectScrollUpButton() { return null }
function SelectScrollDownButton() { return null }

export { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel, SelectItem, SelectSeparator, SelectScrollUpButton, SelectScrollDownButton }
`;

files['table.jsx'] = `import * as React from 'react'
import { cn } from '@/lib/utils'

const Table = React.forwardRef(({ className, ...props }, ref) => (
  <div className="relative w-full overflow-auto rounded-xl">
    <table ref={ref} className={cn('w-full caption-bottom text-sm', className)} {...props} />
  </div>
))
Table.displayName = 'Table'

const TableHeader = React.forwardRef(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn('[&_tr]:border-b [&_tr]:border-border/50', className)} {...props} />
))
TableHeader.displayName = 'TableHeader'

const TableBody = React.forwardRef(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn('[&_tr:last-child]:border-0', className)} {...props} />
))
TableBody.displayName = 'TableBody'

const TableFooter = React.forwardRef(({ className, ...props }, ref) => (
  <tfoot ref={ref} className={cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', className)} {...props} />
))
TableFooter.displayName = 'TableFooter'

const TableRow = React.forwardRef(({ className, ...props }, ref) => (
  <tr ref={ref} className={cn('border-b border-border/30 transition-colors hover:bg-accent/30 data-[state=selected]:bg-muted', className)} {...props} />
))
TableRow.displayName = 'TableRow'

const TableHead = React.forwardRef(({ className, ...props }, ref) => (
  <th ref={ref} className={cn('h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0', className)} {...props} />
))
TableHead.displayName = 'TableHead'

const TableCell = React.forwardRef(({ className, ...props }, ref) => (
  <td ref={ref} className={cn('p-4 align-middle [&:has([role=checkbox])]:pr-0', className)} {...props} />
))
TableCell.displayName = 'TableCell'

const TableCaption = React.forwardRef(({ className, ...props }, ref) => (
  <caption ref={ref} className={cn('mt-4 text-sm text-muted-foreground', className)} {...props} />
))
TableCaption.displayName = 'TableCaption'

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
`;

files['tabs.jsx'] = `import { cn } from '@/lib/utils'
import { createContext, useContext, useState } from 'react'

const TabsContext = createContext({})

function Tabs({ defaultValue, value, onValueChange, children, className, ...props }) {
  const [activeKey, setActiveKey] = useState(value || defaultValue)
  const handleChange = (key) => {
    setActiveKey(key)
    onValueChange?.(key)
  }
  return (
    <TabsContext.Provider value={{ activeKey: value !== undefined ? value : activeKey, handleChange }}>
      <div className={cn('', className)} {...props}>{children}</div>
    </TabsContext.Provider>
  )
}

function TabsList({ children, className, ...props }) {
  return (
    <div className={cn('inline-flex h-11 items-center justify-center rounded-xl glass p-1 mb-4', className)} {...props}>
      {children}
    </div>
  )
}

function TabsTrigger({ value, children, className, ...props }) {
  const { activeKey, handleChange } = useContext(TabsContext)
  const isActive = activeKey === value
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200',
        isActive ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-background/50',
        className
      )}
      onClick={() => handleChange(value)}
      {...props}
    >
      {children}
    </button>
  )
}

function TabsContent({ value, children, className, ...props }) {
  const { activeKey } = useContext(TabsContext)
  if (activeKey !== value) return null
  return <div className={cn('mt-2', className)} {...props}>{children}</div>
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
`;

files['badge.jsx'] = `import { cn } from '@/lib/utils'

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
`;

files['avatar.jsx'] = `import * as React from 'react'
import { cn } from '@/lib/utils'

const Avatar = React.forwardRef(({ className, children, ...props }, ref) => (
  <div ref={ref} className={cn('relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full', className)} {...props}>
    {children}
  </div>
))
Avatar.displayName = 'Avatar'

const AvatarImage = React.forwardRef(({ className, src, alt, ...props }, ref) => {
  const [hasError, setHasError] = React.useState(false)
  if (hasError || !src) return null
  return <img ref={ref} src={src} alt={alt} className={cn('aspect-square h-full w-full object-cover', className)} onError={() => setHasError(true)} {...props} />
})
AvatarImage.displayName = 'AvatarImage'

const AvatarFallback = React.forwardRef(({ className, children, ...props }, ref) => (
  <div ref={ref} className={cn('flex h-full w-full items-center justify-center rounded-full bg-muted text-sm font-medium', className)} {...props}>
    {children}
  </div>
))
AvatarFallback.displayName = 'AvatarFallback'

export { Avatar, AvatarImage, AvatarFallback }
`;

files['dropdown-menu.jsx'] = `import { cn } from '@/lib/utils'
import { createContext, useContext, useState } from 'react'

const DropdownCtx = createContext({})

function DropdownMenu({ children, open, onOpenChange }) {
  const [isOpen, setIsOpen] = useState(open || false)
  return (
    <DropdownCtx.Provider value={{ isOpen: open !== undefined ? open : isOpen, setIsOpen: onOpenChange || setIsOpen }}>
      {children}
    </DropdownCtx.Provider>
  )
}

function DropdownMenuTrigger({ children, asChild, className, ...props }) {
  const { setIsOpen } = useContext(DropdownCtx)
  return <span onClick={() => setIsOpen(prev => typeof prev === 'boolean' ? !prev : true)} className={cn('cursor-pointer', className)} {...props}>{children}</span>
}

function DropdownMenuContent({ children, className, align, sideOffset, ...props }) {
  const { isOpen, setIsOpen } = useContext(DropdownCtx)
  if (!isOpen) return null
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
      <div className={cn('absolute right-0 z-50 mt-1 min-w-[12rem] overflow-hidden rounded-xl glass-card p-1.5', className)} {...props}>
        {children}
      </div>
    </>
  )
}

function DropdownMenuItem({ children, className, inset, onSelect, onClick, ...props }) {
  const { setIsOpen } = useContext(DropdownCtx)
  return (
    <div
      className={cn(
        'relative flex cursor-pointer select-none items-center rounded-lg px-3 py-2 text-sm outline-none transition-colors hover:bg-accent/50',
        inset && 'pl-8',
        className
      )}
      onClick={(e) => { onClick?.(e); onSelect?.(e); setIsOpen(false) }}
      {...props}
    >
      {children}
    </div>
  )
}

function DropdownMenuCheckboxItem({ children, className, checked, onCheckedChange, ...props }) {
  return (
    <div className={cn('relative flex cursor-pointer items-center rounded-lg py-2 pl-8 pr-3 text-sm hover:bg-accent/50', className)} onClick={() => onCheckedChange?.(!checked)} {...props}>
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">{checked && '\\u2713'}</span>
      {children}
    </div>
  )
}

function DropdownMenuRadioItem({ children, className, ...props }) {
  return <div className={cn('relative flex cursor-pointer items-center rounded-lg py-2 pl-8 pr-3 text-sm hover:bg-accent/50', className)} {...props}>{children}</div>
}

function DropdownMenuLabel({ children, className, inset, ...props }) {
  return <div className={cn('px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider', inset && 'pl-8', className)} {...props}>{children}</div>
}

function DropdownMenuSeparator({ className, ...props }) {
  return <div className={cn('-mx-1 my-1 h-px bg-border/50', className)} {...props} />
}

function DropdownMenuShortcut({ className, ...props }) {
  return <span className={cn('ml-auto text-xs tracking-widest opacity-60', className)} {...props} />
}

function DropdownMenuGroup({ children }) { return children }
function DropdownMenuPortal({ children }) { return children }
function DropdownMenuSub({ children }) { return children }
function DropdownMenuSubContent({ children }) { return children }
function DropdownMenuSubTrigger({ children }) { return children }
function DropdownMenuRadioGroup({ children }) { return children }

export {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuCheckboxItem, DropdownMenuRadioItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuGroup,
  DropdownMenuPortal, DropdownMenuSub, DropdownMenuSubContent,
  DropdownMenuSubTrigger, DropdownMenuRadioGroup,
}
`;

files['switch.jsx'] = `import { Switch as AntSwitch } from 'antd'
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
`;

files['checkbox.jsx'] = `import { Checkbox as AntCheckbox } from 'antd'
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
`;

files['progress.jsx'] = `import { Progress as AntProgress } from 'antd'
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

const Progress = forwardRef(({ className, value, ...props }, ref) => (
  <div ref={ref} className={cn('', className)}>
    <AntProgress
      percent={value || 0}
      showInfo={false}
      strokeColor="#2563eb"
      trailColor="rgba(241,245,249,0.5)"
      size="small"
      {...props}
    />
  </div>
))
Progress.displayName = 'Progress'

export { Progress }
`;

files['separator.jsx'] = `import { Divider } from 'antd'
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
`;

files['label.jsx'] = `import * as React from 'react'
import { cn } from '@/lib/utils'

const Label = React.forwardRef(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn('text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70', className)}
    {...props}
  />
))
Label.displayName = 'Label'

export { Label }
`;

files['textarea.jsx'] = `import { Input } from 'antd'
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
`;

files['popover.jsx'] = `import { cn } from '@/lib/utils'
import { createContext, useContext, useState } from 'react'

const PopoverCtx = createContext({})

function Popover({ open, onOpenChange, children }) {
  const [isOpen, setIsOpen] = useState(open || false)
  return (
    <PopoverCtx.Provider value={{ isOpen: open !== undefined ? open : isOpen, setIsOpen: onOpenChange || setIsOpen }}>
      {children}
    </PopoverCtx.Provider>
  )
}

function PopoverTrigger({ children, asChild, ...props }) {
  const { setIsOpen } = useContext(PopoverCtx)
  return <span onClick={() => setIsOpen(prev => typeof prev === 'boolean' ? !prev : true)} className="cursor-pointer" {...props}>{children}</span>
}

function PopoverContent({ children, className, align, sideOffset, ...props }) {
  const { isOpen, setIsOpen } = useContext(PopoverCtx)
  if (!isOpen) return null
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
      <div className={cn('absolute z-50 mt-1 glass-card p-4 rounded-xl', className)} {...props}>
        {children}
      </div>
    </>
  )
}

export { Popover, PopoverTrigger, PopoverContent }
`;

files['scroll-area.jsx'] = `import * as React from 'react'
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
`;

files['tooltip.jsx'] = `import { Tooltip as AntTooltip } from 'antd'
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
`;

files['alert.jsx'] = `import * as React from 'react'
import { cn } from '@/lib/utils'

const Alert = React.forwardRef(({ className, variant = 'default', ...props }, ref) => {
  const variantClasses = {
    default: 'bg-background/50 text-foreground border-border/50',
    destructive: 'bg-destructive/5 border-destructive/30 text-destructive',
    success: 'bg-success/5 border-success/30 text-success',
    warning: 'bg-warning/5 border-warning/30 text-warning',
  }
  return (
    <div
      ref={ref}
      role="alert"
      className={cn(
        'relative w-full rounded-xl border p-4 glass [&>svg~*]:pl-7 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  )
})
Alert.displayName = 'Alert'

const AlertTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h5 ref={ref} className={cn('mb-1 font-medium leading-none tracking-tight', className)} {...props} />
))
AlertTitle.displayName = 'AlertTitle'

const AlertDescription = React.forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('text-sm [&_p]:leading-relaxed', className)} {...props} />
))
AlertDescription.displayName = 'AlertDescription'

export { Alert, AlertTitle, AlertDescription }
`;

files['skeleton.jsx'] = `import { cn } from '@/lib/utils'

function Skeleton({ className, ...props }) {
  return (
    <div className={cn('animate-pulse rounded-xl bg-muted/60', className)} {...props} />
  )
}

export { Skeleton }
`;

// Write all files
let count = 0;
Object.entries(files).forEach(([name, content]) => {
  const filePath = path.join(dir, name);
  fs.writeFileSync(filePath, content, 'utf8');
  count++;
  console.log(`[${count}/21] Wrote: ${name}`);
});

console.log(`\nDone! Wrote ${count} files total.`);
