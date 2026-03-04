import { useState, useMemo } from 'react'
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
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
              }
            : false
        }
        locale={{ emptyText: 'No results found.' }}
        size="middle"
      />
    </div>
  )
}
