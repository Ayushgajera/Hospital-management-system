import { cn } from '@/lib/utils'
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
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">{checked && '\u2713'}</span>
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
