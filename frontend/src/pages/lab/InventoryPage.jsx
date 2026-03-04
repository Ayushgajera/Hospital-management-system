import { useState, useEffect, useCallback, useMemo } from 'react'
import { Package, AlertTriangle, RefreshCw, CheckCircle2, Clock, Send, FileText } from 'lucide-react'
import { Button, Input, Select, Table as AntTable, Tag, Modal, InputNumber } from 'antd'
import { SearchOutlined, SendOutlined, InfoCircleOutlined } from '@ant-design/icons'
import PageTransition from '@/components/common/PageTransition'
import { StatsCard } from '@/components/common/StatsCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { inventoryService } from '@/services/inventoryService'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'

const { TextArea } = Input
const CATEGORIES = ['reagent', 'kit', 'equipment', 'consumable']

function capitalize(str) {
  if (!str) return '-'
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export default function LabInventoryPage() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState([])
  const [lowStockItems, setLowStockItems] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [restockLoading, setRestockLoading] = useState(null)

  // Restock Request Modal
  const [restockModalOpen, setRestockModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [restockQty, setRestockQty] = useState(0)
  const [restockNotes, setRestockNotes] = useState('')

  // Detail Modal
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [detailItem, setDetailItem] = useState(null)

  const stats = useMemo(() => ({
    total: items.length,
    lowStock: lowStockItems.length,
    requested: items.filter((i) => i.restockStatus === 'requested').length,
    approved: items.filter((i) => i.restockStatus === 'approved').length,
  }), [items, lowStockItems])

  const filteredItems = useMemo(() => {
    if (statusFilter === 'all') return items
    return items.filter((i) => (i.restockStatus || 'none') === statusFilter)
  }, [items, statusFilter])

  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true)
      const params = {}
      if (search) params.search = search
      if (category !== 'all') params.category = category
      const [allItems, lowStock] = await Promise.all([
        inventoryService.getAll(params),
        inventoryService.getLowStock(),
      ])
      setItems(Array.isArray(allItems) ? allItems : [])
      setLowStockItems(Array.isArray(lowStock) ? lowStock : [])
    } catch {
      toast.error('Failed to load inventory')
    } finally {
      setLoading(false)
    }
  }, [search, category])

  useEffect(() => { fetchInventory() }, [fetchInventory])

  const handleRestockClick = (item) => {
    setSelectedItem(item)
    const suggested = Math.max((item.lowStockThreshold || 10) * 2 - item.stock, 10)
    setRestockQty(suggested)
    setRestockNotes('')
    setRestockModalOpen(true)
  }

  const handleConfirmRestock = async () => {
    if (!selectedItem) return
    if (!restockQty || restockQty <= 0) {
      toast.error('Please enter a valid quantity')
      return
    }
    try {
      setRestockLoading(selectedItem._id)
      await inventoryService.requestRestock(selectedItem._id, {
        quantity: restockQty,
        notes: restockNotes,
      })
      toast.success(`Restock requested for ${selectedItem.itemName} (Qty: ${restockQty})`)
      setRestockModalOpen(false)
      fetchInventory()
    } catch {
      toast.error('Failed to request restock')
    } finally {
      setRestockLoading(null)
    }
  }

  const handleViewDetail = (item) => {
    setDetailItem(item)
    setDetailModalOpen(true)
  }

  if (loading && items.length === 0) return <PageLoader />

  const columns = [
    {
      title: 'Item Name', dataIndex: 'itemName', key: 'name',
      sorter: (a, b) => a.itemName.localeCompare(b.itemName),
      render: (val, row) => (
        <button onClick={() => handleViewDetail(row)} className="text-left hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
          <span className="font-medium text-slate-800 dark:text-white">{val}</span>
        </button>
      ),
    },
    {
      title: 'Category', dataIndex: 'category', key: 'category',
      render: (val) => <Tag color="blue">{capitalize(val)}</Tag>,
      filters: CATEGORIES.map((c) => ({ text: capitalize(c), value: c })),
      onFilter: (value, record) => record.category === value,
    },
    {
      title: 'Stock', key: 'stock', sorter: (a, b) => a.stock - b.stock,
      render: (_, row) => {
        const isLow = row.stock < (row.lowStockThreshold || 10)
        return (
          <div className="flex items-center gap-2">
            <span className={cn('font-semibold', isLow ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-white')}>
              {row.stock}
            </span>
            <span className="text-xs text-slate-400">{row.unit || 'units'}</span>
            {isLow && <AlertTriangle className="h-3.5 w-3.5 text-red-500" />}
          </div>
        )
      },
    },
    {
      title: 'Threshold', dataIndex: 'lowStockThreshold', key: 'threshold',
      render: (val) => <span className="text-slate-500 dark:text-slate-400">{val ?? 10}</span>,
    },
    {
      title: 'Restock Status', key: 'restockStatus',
      render: (_, row) => {
        if (!row.restockStatus || row.restockStatus === 'none') {
          return <span className="text-slate-400 text-xs">No request</span>
        }
        return (
          <div className="flex flex-col gap-0.5">
            <StatusBadge status={row.restockStatus} />
            {row.requestedQuantity > 0 && (
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Qty: {row.requestedQuantity}</span>
            )}
          </div>
        )
      },
    },
    {
      title: 'Last Restocked', dataIndex: 'lastRestocked', key: 'lastRestocked',
      render: (val) => val
        ? <span className="text-xs text-slate-500 dark:text-slate-400">{new Date(val).toLocaleDateString()}</span>
        : <span className="text-xs text-slate-400">Never</span>,
    },
    {
      title: 'Actions', key: 'actions', align: 'right', fixed: 'right', width: 180,
      render: (_, row) => {
        const canRequest = !row.restockStatus || row.restockStatus === 'none' || row.restockStatus === 'delivered'
        return (
          <div className="flex items-center gap-2 justify-end">
            <Button size="small" type="text" icon={<InfoCircleOutlined />} onClick={() => handleViewDetail(row)} />
            {canRequest && (
              <Button size="small" type="primary" icon={<SendOutlined />} onClick={() => handleRestockClick(row)} loading={restockLoading === row._id}>
                Request Restock
              </Button>
            )}
            {row.restockStatus === 'requested' && (
              <Tag color="orange" className="text-xs">Pending</Tag>
            )}
            {row.restockStatus === 'approved' && (
              <Tag color="blue" className="text-xs">Approved</Tag>
            )}
          </div>
        )
      },
    },
  ]

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Lab Inventory</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage lab supplies and request restocks</p>
          </div>
          <Button icon={<RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />} onClick={fetchInventory}>Refresh</Button>
        </div>

        {/* Low Stock Alert */}
        <AnimatePresence>
          {lowStockItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="glass-card border-l-4 border-l-red-500 bg-red-50/50 dark:bg-red-900/10 p-4 flex items-start gap-3"
            >
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-800 dark:text-red-300">
                  {lowStockItems.length} item{lowStockItems.length !== 1 ? 's are' : ' is'} below low stock threshold
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {lowStockItems.slice(0, 5).map((item) => (
                    <Tag key={item._id} color="red" className="text-xs cursor-pointer" onClick={() => handleRestockClick(item)}>
                      {item.itemName} ({item.stock}/{item.lowStockThreshold || 10})
                    </Tag>
                  ))}
                  {lowStockItems.length > 5 && (
                    <span className="text-xs text-red-600 dark:text-red-400">+{lowStockItems.length - 5} more</span>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Total Items" value={stats.total} icon={Package} />
          <StatsCard title="Low Stock" value={stats.lowStock} icon={AlertTriangle} className={stats.lowStock > 0 ? 'border-l-4 border-l-red-500' : ''} />
          <StatsCard title="Restock Requested" value={stats.requested} icon={Clock} className={stats.requested > 0 ? 'border-l-4 border-l-yellow-500' : ''} />
          <StatsCard title="Restock Approved" value={stats.approved} icon={CheckCircle2} className={stats.approved > 0 ? 'border-l-4 border-l-blue-500' : ''} />
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input prefix={<SearchOutlined />} placeholder="Search inventory items..." value={search} onChange={(e) => setSearch(e.target.value)} allowClear className="w-full sm:w-64" size="large" />
          <Select value={category} onChange={setCategory} className="w-full sm:w-[180px]" size="large" options={[{ value: 'all', label: 'All Categories' }, ...CATEGORIES.map((c) => ({ value: c, label: capitalize(c) }))]} />
          <Select value={statusFilter} onChange={setStatusFilter} className="w-full sm:w-[180px]" size="large" options={[{ value: 'all', label: 'All Statuses' }, { value: 'none', label: 'No Request' }, { value: 'requested', label: 'Requested' }, { value: 'approved', label: 'Approved' }, { value: 'delivered', label: 'Delivered' }]} />
        </div>

        {/* Table */}
        {filteredItems.length === 0 ? (
          <EmptyState icon={Package} title="No inventory items found" description={search || category !== 'all' || statusFilter !== 'all' ? 'Try adjusting your search or filters.' : 'No inventory items have been added yet. Contact an admin to add inventory items.'} />
        ) : (
          <div className="glass-card rounded-2xl p-0 overflow-hidden">
            <AntTable
              columns={columns} dataSource={filteredItems} rowKey="_id"
              pagination={{ pageSize: 15, showSizeChanger: true, pageSizeOptions: [10, 15, 30, 50] }}
              scroll={{ x: 900 }} size="middle"
              rowClassName={(record) => record.stock < (record.lowStockThreshold || 10) ? 'bg-red-50/30 dark:bg-red-900/5' : ''}
            />
          </div>
        )}

        {/* ─── Restock Request Modal ─── */}
        <Modal open={restockModalOpen} onCancel={() => setRestockModalOpen(false)} title={null} footer={null} centered width={480} destroyOnClose>
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center">
                <Send className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Request Restock</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">This will notify the admin for approval</p>
              </div>
            </div>

            {selectedItem && (
              <div className="glass rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800 dark:text-white">{selectedItem.itemName}</span>
                  <Tag color="blue">{capitalize(selectedItem.category)}</Tag>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span>Current Stock: <strong className={cn(selectedItem.stock < (selectedItem.lowStockThreshold || 10) ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-white')}>{selectedItem.stock} {selectedItem.unit || 'units'}</strong></span>
                  <span>Threshold: <strong>{selectedItem.lowStockThreshold || 10}</strong></span>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Quantity Needed <span className="text-red-500">*</span></label>
              <InputNumber value={restockQty} onChange={(val) => setRestockQty(val)} min={1} max={99999} className="w-full" size="large" placeholder="Enter quantity" />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Notes / Reason <span className="text-slate-400">(optional)</span></label>
              <TextArea value={restockNotes} onChange={(e) => setRestockNotes(e.target.value)} rows={3} placeholder="e.g., Running low due to increased test volume this week..." maxLength={500} showCount />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setRestockModalOpen(false)}>Cancel</Button>
              <Button type="primary" icon={<SendOutlined />} loading={!!restockLoading} onClick={handleConfirmRestock}>Submit Request</Button>
            </div>
          </div>
        </Modal>

        {/* ─── Item Detail Modal ─── */}
        <Modal open={detailModalOpen} onCancel={() => setDetailModalOpen(false)} title={null} footer={null} centered width={480} destroyOnClose>
          {detailItem && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center">
                  <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">{detailItem.itemName}</h3>
                  <Tag color="blue">{capitalize(detailItem.category)}</Tag>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="glass rounded-xl p-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Current Stock</p>
                  <p className={cn('text-xl font-bold', detailItem.stock < (detailItem.lowStockThreshold || 10) ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-white')}>
                    {detailItem.stock} <span className="text-sm font-normal text-slate-400">{detailItem.unit || 'units'}</span>
                  </p>
                </div>
                <div className="glass rounded-xl p-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Low Stock Threshold</p>
                  <p className="text-xl font-bold text-slate-800 dark:text-white">{detailItem.lowStockThreshold || 10}</p>
                </div>
              </div>

              <div className="glass rounded-xl p-4 space-y-2">
                <h4 className="text-sm font-semibold text-slate-800 dark:text-white">Restock Status</h4>
                <div className="flex items-center gap-2">
                  <StatusBadge status={detailItem.restockStatus || 'none'} />
                  {detailItem.requestedQuantity > 0 && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">Qty requested: {detailItem.requestedQuantity}</span>
                  )}
                </div>
                {detailItem.restockNotes && (
                  <div className="mt-2 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1"><FileText className="h-3 w-3" /> Notes:</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{detailItem.restockNotes}</p>
                  </div>
                )}
                {detailItem.requestedBy?.name && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">Requested by: {detailItem.requestedBy.name}</p>
                )}
                {detailItem.lastRestocked && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">Last restocked: {new Date(detailItem.lastRestocked).toLocaleDateString()}</p>
                )}
              </div>

              {(!detailItem.restockStatus || detailItem.restockStatus === 'none' || detailItem.restockStatus === 'delivered') && (
                <Button type="primary" block icon={<SendOutlined />} onClick={() => { setDetailModalOpen(false); handleRestockClick(detailItem) }}>
                  Request Restock
                </Button>
              )}
            </div>
          )}
        </Modal>
      </div>
    </PageTransition>
  )
}
