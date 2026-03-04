import { Select as AntSelect } from 'antd'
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
