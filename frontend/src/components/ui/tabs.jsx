import { cn } from '@/lib/utils'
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
