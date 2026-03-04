import { Modal } from 'antd'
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
