import { cn } from '@/lib/utils'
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
