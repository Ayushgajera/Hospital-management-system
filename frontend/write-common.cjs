const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, 'src', 'components', 'common');

const files = {
  'LoadingSpinner.jsx': `import { Spin } from 'antd'
import { LoadingOutlined } from '@ant-design/icons'
import { cn } from '@/lib/utils'

export function LoadingSpinner({ fullPage = false, className, size = 'default' }) {
  const sizeMap = { small: 24, default: 32, large: 48 }
  const indicator = <LoadingOutlined style={{ fontSize: sizeMap[size] || 32 }} spin />

  if (fullPage) {
    return (
      <div className={cn('flex h-screen w-full items-center justify-center', className)}>
        <Spin indicator={indicator} />
      </div>
    )
  }

  return <Spin indicator={indicator} className={className} />
}
`,

  'ProtectedRoute.jsx': `import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner fullPage />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}
`,

  'RoleRoute.jsx': `import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export function RoleRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner fullPage />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user?.role)) {
    const redirectMap = {
      admin: '/admin/dashboard',
      doctor: '/doctor/dashboard',
      patient: '/patient/dashboard',
      lab_technician: '/lab/dashboard',
    }
    return <Navigate to={redirectMap[user?.role] || '/login'} replace />
  }

  return children
}
`,

  'ConfirmDialog.jsx': `import { useState } from 'react'
import { Modal } from 'antd'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

export function ConfirmDialog({
  open,
  onOpenChange,
  title = 'Are you sure?',
  description,
  onConfirm,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'destructive',
}) {
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    setLoading(true)
    try {
      await onConfirm?.()
      onOpenChange?.(false)
    } catch {
      // Let caller handle errors
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onCancel={() => onOpenChange?.(false)}
      title={title}
      footer={null}
      centered
      destroyOnClose
    >
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{description}</p>
      )}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => onOpenChange?.(false)} disabled={loading}>
          {cancelText}
        </Button>
        <Button variant={variant} onClick={handleConfirm} disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {confirmText}
        </Button>
      </div>
    </Modal>
  )
}
`,

  'DataTable.jsx': `import { useState, useMemo } from 'react'
import { Table, Input } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { cn } from '@/lib/utils'

export function DataTable({ columns, data, searchable = true, searchPlaceholder = 'Search...', pageSize = 10, className }) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search) return data
    const lower = search.toLowerCase()
    return data.filter(row =>
      columns.some(col => {
        const val = row[col.key]
        return val != null && String(val).toLowerCase().includes(lower)
      })
    )
  }, [data, search, columns])

  const antColumns = useMemo(() =>
    columns.map(col => ({
      title: col.label,
      dataIndex: col.key,
      key: col.key,
      sorter: col.sortable !== false
        ? (a, b) => {
            const aVal = a[col.key] ?? ''
            const bVal = b[col.key] ?? ''
            if (typeof aVal === 'number' && typeof bVal === 'number') return aVal - bVal
            return String(aVal).localeCompare(String(bVal))
          }
        : undefined,
      render: col.render ? (value, record) => col.render(value, record) : undefined,
    })),
    [columns]
  )

  return (
    <div className={cn('space-y-4', className)}>
      {searchable && (
        <Input
          placeholder={searchPlaceholder}
          prefix={<SearchOutlined className="text-slate-400" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
          className="max-w-sm"
        />
      )}
      <Table
        columns={antColumns}
        dataSource={filtered}
        rowKey={(row) => row.id ?? row._id ?? JSON.stringify(row)}
        pagination={
          filtered.length > pageSize
            ? {
                pageSize,
                showSizeChanger: false,
                showTotal: (total, range) => \`\${range[0]}-\${range[1]} of \${total}\`,
              }
            : false
        }
        locale={{ emptyText: 'No results found.' }}
        size="middle"
      />
    </div>
  )
}
`,

  'EmptyState.jsx': `import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { fadeIn } from '@/config/motionVariants'

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <motion.div
      {...fadeIn}
      className={cn('flex flex-col items-center justify-center py-16 text-center', className)}
    >
      {Icon && (
        <div className="glass rounded-2xl p-5 mb-5">
          <Icon className="h-10 w-10 text-slate-400 dark:text-slate-500" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  )
}
`,

  'PageLoader.jsx': `import { Skeleton } from 'antd'
import { motion } from 'framer-motion'
import { fadeIn } from '@/config/motionVariants'

export function PageLoader() {
  return (
    <motion.div {...fadeIn} className="space-y-6">
      <Skeleton.Input active size="large" style={{ width: 200 }} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card rounded-2xl p-6 space-y-3">
            <Skeleton.Input active size="small" style={{ width: 100 }} />
            <Skeleton.Input active size="large" style={{ width: 60 }} />
            <Skeleton.Input active size="small" style={{ width: 140 }} />
          </div>
        ))}
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200/60 dark:border-white/[0.06]">
          <Skeleton.Input active style={{ width: 250 }} />
        </div>
        <div className="p-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton active key={i} paragraph={false} />
          ))}
        </div>
      </div>
    </motion.div>
  )
}
`,

  'SearchInput.jsx': `import { useState, useEffect, useRef } from 'react'
import { Input } from 'antd'
import { SearchOutlined, CloseCircleFilled } from '@ant-design/icons'
import { cn } from '@/lib/utils'

export function SearchInput({ value = '', onChange, placeholder = 'Search...', delay = 300, className }) {
  const [internal, setInternal] = useState(value)
  const timerRef = useRef(null)

  useEffect(() => {
    setInternal(value)
  }, [value])

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      if (internal !== value) {
        onChange?.(internal)
      }
    }, delay)
    return () => clearTimeout(timerRef.current)
  }, [internal, delay])

  return (
    <Input
      placeholder={placeholder}
      prefix={<SearchOutlined className="text-slate-400" />}
      value={internal}
      onChange={(e) => setInternal(e.target.value)}
      allowClear
      className={cn('', className)}
    />
  )
}
`,

  'StatsCard.jsx': `import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { cardHover } from '@/config/motionVariants'
import { TrendingUp, TrendingDown } from 'lucide-react'

export function StatsCard({ title, value, icon: Icon, description, trend, className }) {
  return (
    <motion.div
      {...cardHover}
      className={cn('glass-card rounded-2xl p-6', className)}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        {Icon && (
          <div className="glass rounded-xl p-2.5">
            <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
        )}
      </div>
      <div className="mt-3">
        <p className="text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
        {(trend != null || description) && (
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            {trend != null && (
              <span className={cn(
                'flex items-center font-semibold px-1.5 py-0.5 rounded-md',
                trend >= 0
                  ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10'
                  : 'text-red-700 bg-red-50 dark:text-red-400 dark:bg-red-500/10'
              )}>
                {trend >= 0 ? <TrendingUp className="mr-0.5 h-3 w-3" /> : <TrendingDown className="mr-0.5 h-3 w-3" />}
                {Math.abs(trend)}%
              </span>
            )}
            {description && <span className="text-slate-500 dark:text-slate-400">{description}</span>}
          </div>
        )}
      </div>
    </motion.div>
  )
}
`,

  'Timeline.jsx': `import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { staggerContainer, staggerItem } from '@/config/motionVariants'

const variantColors = {
  default: 'bg-blue-500 border-blue-500 shadow-blue-500/30',
  success: 'bg-emerald-500 border-emerald-500 shadow-emerald-500/30',
  warning: 'bg-amber-500 border-amber-500 shadow-amber-500/30',
  destructive: 'bg-red-500 border-red-500 shadow-red-500/30',
}

export function Timeline({ items }) {
  if (!items?.length) return null

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="relative space-y-0"
    >
      {items.map((item, index) => (
        <motion.div
          key={item.id ?? index}
          variants={staggerItem}
          className="relative flex gap-4 pb-8 last:pb-0"
        >
          {index < items.length - 1 && (
            <div className="absolute left-[11px] top-6 h-full w-0.5 bg-slate-200 dark:bg-slate-700" />
          )}

          <div className="relative z-10 flex-shrink-0">
            {item.icon ? (
              <div className={cn(
                'flex h-6 w-6 items-center justify-center rounded-full text-white shadow-lg',
                variantColors[item.variant || 'default']
              )}>
                <item.icon className="h-3 w-3" />
              </div>
            ) : (
              <div className={cn(
                'mt-1 h-3 w-3 rounded-full border-2 shadow-sm',
                variantColors[item.variant || 'default']
              )} />
            )}
          </div>

          <div className="flex-1 min-w-0">
            {item.date && (
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-0.5 font-medium">{item.date}</p>
            )}
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{item.title}</p>
            {item.description && (
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{item.description}</p>
            )}
            {item.content && (
              <div className="mt-2">{item.content}</div>
            )}
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}
`,

  'StatusBadge.jsx': `import { Tag } from 'antd'
import { cn } from '@/lib/utils'

const statusConfig = {
  pending: { color: 'warning', className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20' },
  requested: { color: 'warning', className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20' },
  confirmed: { color: 'processing', className: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20' },
  approved: { color: 'processing', className: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20' },
  active: { color: 'processing', className: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20' },
  completed: { color: 'success', className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' },
  delivered: { color: 'success', className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' },
  verified: { color: 'success', className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' },
  cancelled: { color: 'error', className: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20' },
  rejected: { color: 'error', className: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20' },
  inactive: { color: 'error', className: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20' },
  failed: { color: 'error', className: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20' },
  in_progress: { color: 'purple', className: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20' },
  processing: { color: 'purple', className: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20' },
  collected: { color: 'purple', className: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20' },
  sample_collected: { color: 'cyan', className: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20' },
}

function formatStatus(status) {
  return status
    .replace(/_/g, ' ')
    .replace(/\\b\\w/g, (c) => c.toUpperCase())
}

export function StatusBadge({ status, className }) {
  const config = statusConfig[status?.toLowerCase()] || { color: 'default', className: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20' }

  return (
    <Tag
      bordered
      className={cn(
        'rounded-lg px-2.5 py-0.5 text-xs font-semibold border',
        config.className,
        className
      )}
    >
      {formatStatus(status || 'unknown')}
    </Tag>
  )
}
`,

  'PageTransition.jsx': `import { motion } from 'framer-motion'
import { pageTransition } from '@/config/motionVariants'

export function PageTransition({ children, className }) {
  return (
    <motion.div
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      exit={pageTransition.exit}
      transition={pageTransition.transition}
      className={className}
    >
      {children}
    </motion.div>
  )
}
`,

  'AnimatedList.jsx': `import { motion } from 'framer-motion'
import { staggerContainer, staggerItem } from '@/config/motionVariants'

export function AnimatedList({ children, className }) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function AnimatedListItem({ children, className }) {
  return (
    <motion.div variants={staggerItem} className={className}>
      {children}
    </motion.div>
  )
}
`,
};

// Write all files
for (const [filename, content] of Object.entries(files)) {
  const filePath = path.join(base, filename);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Written:', filePath);
}

console.log('All 13 common component files written successfully!');
