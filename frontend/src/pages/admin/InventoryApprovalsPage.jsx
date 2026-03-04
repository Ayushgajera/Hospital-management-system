import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Package, AlertTriangle, RefreshCw, CheckCircle2, Clock, Truck,
  Plus, Pencil, Trash2, Send, FileText, Search,
} from 'lucide-react'
import {
  Button, Input, Select, Table as AntTable, Tag, Modal, InputNumber, Tabs,
} from 'antd'
import {
  SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined,
  CheckOutlined, InfoCircleOutlined,
} from '@ant-design/icons'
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

const emptyForm = { itemName: '', category: 'reagent', stock: 0, unit: 'units', lowStockThreshold: 10 }

export default function InventoryApprovalsPage() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState([])
  const [lowStockItems, setLowStockItems] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [actionLoading, setActionLoading] = useState(null)

  // Add / Edit Modal
  const [formModalOpen, setFormModalOpen] = useState(false)
  const [formMode, setFormMode] = useState('add') // 'add' | 'edit'
  const [formData, setFormData] = useState({ ...emptyForm })
  const [formSaving, setFormSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)

  // Delete confirmation
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deleteItem, setDeleteItem] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Complete Restock Modal
  const [completeModalOpen, setCompleteModalOpen] = useState(false)
  const [completeItem, setCompleteItem] = useState(null)
  const [completeQty, setCompleteQty] = useState(0)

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
    let result = items
    if (activeTab !== 'all') {
      if (activeTab === 'low-stock') {
        result = result.filter((i) => i.stock < (i.lowStockThreshold || 10))
      } else {
        result = result.filter((i) => i.restockStatus === activeTab)
      }
    }
    if (search) {
      const s = search.toLowerCase()
      result = result.filter((i) => i.itemName.toLowerCase().includes(s) || (i.category || '').toLowerCase().includes(s))
    }
    return result
  }, [items, activeTab, search])

  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true)
      const [allItems, lowStock] = await Promise.all([
        inventoryService.getAll(),
        inventoryService.getLowStock(),
      ])
      setItems(Array.isArray(allItems) ? allItems : [])
      setLowStockItems(Array.isArray(lowStock) ? lowStock : [])
    } catch {
      toast.error('Failed to load inventory')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchInventory() }, [fetchInventory])

  // ── Add / Edit ──
  const handleOpenAdd = () => {
    setFormMode('add')
    setFormData({ ...emptyForm })
    setEditingId(null)
    setFormModalOpen(true)
  }

  const handleOpenEdit = (item) => {
    setFormMode('edit')
    setFormData({
      itemName: item.itemName,
      category: item.category,
      stock: item.stock,
      unit: item.unit || 'units',
      lowStockThreshold: item.lowStockThreshold || 10,
    })
    setEditingId(item._id)
    setFormModalOpen(true)
  }

  const handleFormSave = async () => {
    if (!formData.itemName.trim()) {
      toast.error('Item name is required')
      return
    }
    if (formData.stock < 0) {
      toast.error('Stock cannot be negative')
      return
    }
    try {
      setFormSaving(true)
      if (formMode === 'add') {
        await inventoryService.create(formData)
        toast.success(`${formData.itemName} added to inventory`)
      } else {
        await inventoryService.update(editingId, formData)
        toast.success(`${formData.itemName} updated`)
      }
      setFormModalOpen(false)
      fetchInventory()
    } catch {
      toast.error(formMode === 'add' ? 'Failed to add item' : 'Failed to update item')
    } finally {
      setFormSaving(false)
    }
  }

  // ── Delete ──
  const handleDeleteClick = (item) => {
    setDeleteItem(item)
    setDeleteModalOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteItem) return
    try {
      setDeleteLoading(true)
      await inventoryService.delete(deleteItem._id)
      toast.success(`${deleteItem.itemName} deleted`)
      setDeleteModalOpen(false)
      fetchInventory()
    } catch {
      toast.error('Failed to delete item')
    } finally {
      setDeleteLoading(false)
    }
  }

  // ── Approve Restock ──
  const handleApprove = async (item) => {
    try {
      setActionLoading(item._id)
      await inventoryService.approveRestock(item._id)
      toast.success(`Restock approved for ${item.itemName}`)
      fetchInventory()
    } catch {
      toast.error('Failed to approve restock')
    } finally {
      setActionLoading(null)
    }
  }

  // ── Complete Restock ──
  const handleCompleteClick = (item) => {
    setCompleteItem(item)
    setCompleteQty(item.requestedQuantity || 0)
    setCompleteModalOpen(true)
  }

  const handleCompleteConfirm = async () => {
    if (!completeQty || completeQty <= 0) {
      toast.error('Enter a valid quantity')
      return
    }
    try {
      setActionLoading(completeItem._id)
      await inventoryService.completeRestock(completeItem._id, completeQty)
      toast.success(`Restock completed for ${completeItem.itemName} (+${completeQty})`)
      setCompleteModalOpen(false)
      fetchInventory()
    } catch {
      toast.error('Failed to complete restock')
    } finally {
      setActionLoading(null)
    }
  }

  // ── Detail ──
  const handleViewDetail = (item) => {
    setDetailItem(item)
    setDetailModalOpen(true)
  }

  if (loading && items.length === 0) return <PageLoader />

  const tabItems = [
    { key: 'all', label: `All (${items.length})` },
    { key: 'requested', label: `Pending (${stats.requested})` },
    { key: 'approved', label: `Approved (${stats.approved})` },
    { key: 'low-stock', label: `Low Stock (${stats.lowStock})` },
  ]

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
            {row.requestedBy?.name && (
              <span className="text-[10px] text-slate-500 dark:text-slate-400">By: {row.requestedBy.name}</span>
            )}
          </div>
        )
      },
    },
    {
      title: 'Actions', key: 'actions', align: 'right', fixed: 'right', width: 260,
      render: (_, row) => (
        <div className="flex items-center gap-1.5 justify-end flex-wrap">
          {row.restockStatus === 'requested' && (
            <Button
              size="small" type="primary"
              icon={<CheckOutlined />}
              onClick={() => handleApprove(row)}
              loading={actionLoading === row._id}
              className="bg-emerald-600 hover:bg-emerald-700 border-emerald-600"
            >
              Approve
            </Button>
          )}
          {row.restockStatus === 'approved' && (
            <Button
              size="small" type="primary"
              icon={<CheckOutlined />}
              onClick={() => handleCompleteClick(row)}
              loading={actionLoading === row._id}
            >
              Complete
            </Button>
          )}
          <Button size="small" type="text" icon={<InfoCircleOutlined />} onClick={() => handleViewDetail(row)} />
          <Button size="small" type="text" icon={<EditOutlined />} onClick={() => handleOpenEdit(row)} />
          <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => handleDeleteClick(row)} />
        </div>
      ),
    },
  ]

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Inventory Management</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage items, approve restocks, and track stock levels</p>
          </div>
          <div className="flex items-center gap-2">
            <Button icon={<RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />} onClick={fetchInventory}>Refresh</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenAdd}>Add Item</Button>
          </div>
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
                  {lowStockItems.slice(0, 6).map((item) => (
                    <Tag key={item._id} color="red" className="text-xs cursor-pointer" onClick={() => handleViewDetail(item)}>
                      {item.itemName} ({item.stock}/{item.lowStockThreshold || 10})
                    </Tag>
                  ))}
                  {lowStockItems.length > 6 && (
                    <span className="text-xs text-red-600 dark:text-red-400">+{lowStockItems.length - 6} more</span>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pending Restock Requests Alert */}
        <AnimatePresence>
          {stats.requested > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="glass-card border-l-4 border-l-yellow-500 bg-yellow-50/50 dark:bg-yellow-900/10 p-4 flex items-start gap-3"
            >
              <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-300">
                  {stats.requested} restock request{stats.requested !== 1 ? 's' : ''} awaiting approval
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {items.filter((i) => i.restockStatus === 'requested').slice(0, 4).map((item) => (
                    <Tag key={item._id} color="orange" className="text-xs cursor-pointer" onClick={() => handleViewDetail(item)}>
                      {item.itemName} {item.requestedQuantity > 0 ? `(Qty: ${item.requestedQuantity})` : ''}
                    </Tag>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Total Items" value={stats.total} icon={Package} />
          <StatsCard title="Low Stock" value={stats.lowStock} icon={AlertTriangle} className={stats.lowStock > 0 ? 'border-l-4 border-l-red-500' : ''} />
          <StatsCard title="Pending Requests" value={stats.requested} icon={Clock} className={stats.requested > 0 ? 'border-l-4 border-l-yellow-500' : ''} />
          <StatsCard title="Approved" value={stats.approved} icon={CheckCircle2} className={stats.approved > 0 ? 'border-l-4 border-l-blue-500' : ''} />
        </div>

        {/* Tabs + Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Tabs items={tabItems} activeKey={activeTab} onChange={setActiveTab} className="flex-1" />
          <Input
            prefix={<SearchOutlined />}
            placeholder="Search items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
            className="w-full sm:w-64"
            size="large"
          />
        </div>

        {/* Table */}
        {filteredItems.length === 0 ? (
          <EmptyState
            icon={Package}
            title={activeTab === 'all' ? 'No inventory items' : `No ${activeTab === 'low-stock' ? 'low stock' : activeTab} items`}
            description={
              activeTab === 'all'
                ? 'Click "Add Item" to add your first inventory item.'
                : `There are no items matching "${activeTab === 'low-stock' ? 'low stock' : activeTab}" filter.`
            }
          />
        ) : (
          <div className="glass-card rounded-2xl p-0 overflow-hidden">
            <AntTable
              columns={columns}
              dataSource={filteredItems}
              rowKey="_id"
              pagination={{ pageSize: 15, showSizeChanger: true, pageSizeOptions: [10, 15, 30, 50] }}
              scroll={{ x: 1000 }}
              size="middle"
              rowClassName={(record) => {
                if (record.restockStatus === 'requested') return 'bg-yellow-50/30 dark:bg-yellow-900/5'
                if (record.stock < (record.lowStockThreshold || 10)) return 'bg-red-50/30 dark:bg-red-900/5'
                return ''
              }}
            />
          </div>
        )}

        {/* ─── Add / Edit Item Modal ─── */}
        <Modal
          open={formModalOpen}
          onCancel={() => setFormModalOpen(false)}
          title={null}
          footer={null}
          centered
          width={500}
          destroyOnClose
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className={cn(
                'h-10 w-10 rounded-xl flex items-center justify-center',
                formMode === 'add' ? 'bg-emerald-100 dark:bg-emerald-500/10' : 'bg-blue-100 dark:bg-blue-500/10',
              )}>
                {formMode === 'add'
                  ? <Plus className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  : <Pencil className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                }
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                  {formMode === 'add' ? 'Add New Item' : 'Edit Item'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formMode === 'add' ? 'Add a new item to lab inventory' : 'Update item details'}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Item Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.itemName}
                  onChange={(e) => setFormData((p) => ({ ...p, itemName: e.target.value }))}
                  placeholder="e.g., CBC Reagent Kit"
                  size="large"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={formData.category}
                    onChange={(val) => setFormData((p) => ({ ...p, category: val }))}
                    className="w-full"
                    size="large"
                    options={CATEGORIES.map((c) => ({ value: c, label: capitalize(c) }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Unit</label>
                  <Input
                    value={formData.unit}
                    onChange={(e) => setFormData((p) => ({ ...p, unit: e.target.value }))}
                    placeholder="e.g., bottles, packs"
                    size="large"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Current Stock <span className="text-red-500">*</span>
                  </label>
                  <InputNumber
                    value={formData.stock}
                    onChange={(val) => setFormData((p) => ({ ...p, stock: val }))}
                    min={0}
                    max={999999}
                    className="w-full"
                    size="large"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Low Stock Threshold</label>
                  <InputNumber
                    value={formData.lowStockThreshold}
                    onChange={(val) => setFormData((p) => ({ ...p, lowStockThreshold: val }))}
                    min={0}
                    max={999999}
                    className="w-full"
                    size="large"
                    placeholder="10"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setFormModalOpen(false)}>Cancel</Button>
              <Button type="primary" loading={formSaving} onClick={handleFormSave}>
                {formMode === 'add' ? 'Add Item' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </Modal>

        {/* ─── Delete Confirmation Modal ─── */}
        <Modal
          open={deleteModalOpen}
          onCancel={() => setDeleteModalOpen(false)}
          title={null}
          footer={null}
          centered
          width={420}
          destroyOnClose
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-red-100 dark:bg-red-500/10 flex items-center justify-center">
                <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Delete Item</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">This action cannot be undone</p>
              </div>
            </div>

            {deleteItem && (
              <div className="glass rounded-xl p-4">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Are you sure you want to delete <strong className="text-slate-800 dark:text-white">{deleteItem.itemName}</strong>?
                </p>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Category: {capitalize(deleteItem.category)}</span>
                  <span>Stock: {deleteItem.stock} {deleteItem.unit || 'units'}</span>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setDeleteModalOpen(false)}>Cancel</Button>
              <Button type="primary" danger loading={deleteLoading} onClick={handleDeleteConfirm}>
                Delete Item
              </Button>
            </div>
          </div>
        </Modal>

        {/* ─── Complete Restock Modal ─── */}
        <Modal
          open={completeModalOpen}
          onCancel={() => setCompleteModalOpen(false)}
          title={null}
          footer={null}
          centered
          width={480}
          destroyOnClose
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center">
                <Truck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Complete Restock</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Mark the restock as delivered and update stock</p>
              </div>
            </div>

            {completeItem && (
              <>
                <div className="glass rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800 dark:text-white">{completeItem.itemName}</span>
                    <Tag color="blue">{capitalize(completeItem.category)}</Tag>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span>Current Stock: <strong className="text-slate-800 dark:text-white">{completeItem.stock} {completeItem.unit || 'units'}</strong></span>
                    <span>Threshold: <strong>{completeItem.lowStockThreshold || 10}</strong></span>
                  </div>
                  {completeItem.requestedQuantity > 0 && (
                    <div className="mt-1 pt-2 border-t border-slate-200 dark:border-slate-700">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Requested Quantity: <strong className="text-blue-600 dark:text-blue-400">{completeItem.requestedQuantity}</strong>
                      </span>
                    </div>
                  )}
                  {completeItem.restockNotes && (
                    <div className="mt-1 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1">
                        <FileText className="h-3 w-3" /> Lab Tech Notes:
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{completeItem.restockNotes}</p>
                    </div>
                  )}
                  {completeItem.requestedBy?.name && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">Requested by: {completeItem.requestedBy.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Quantity Received <span className="text-red-500">*</span>
                  </label>
                  <InputNumber
                    value={completeQty}
                    onChange={(val) => setCompleteQty(val)}
                    min={1}
                    max={999999}
                    className="w-full"
                    size="large"
                    placeholder="Enter quantity received"
                  />
                  <p className="text-xs text-slate-400">
                    New stock after completion: <strong className="text-emerald-600 dark:text-emerald-400">{(completeItem.stock || 0) + (completeQty || 0)} {completeItem.unit || 'units'}</strong>
                  </p>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setCompleteModalOpen(false)}>Cancel</Button>
              <Button type="primary" loading={!!actionLoading} onClick={handleCompleteConfirm}>
                Mark as Delivered
              </Button>
            </div>
          </div>
        </Modal>

        {/* ─── Item Detail Modal ─── */}
        <Modal
          open={detailModalOpen}
          onCancel={() => setDetailModalOpen(false)}
          title={null}
          footer={null}
          centered
          width={480}
          destroyOnClose
        >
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

              <div className="flex gap-2">
                {detailItem.restockStatus === 'requested' && (
                  <Button
                    type="primary"
                    block
                    icon={<CheckOutlined />}
                    loading={actionLoading === detailItem._id}
                    onClick={() => { handleApprove(detailItem); setDetailModalOpen(false) }}
                    className="bg-emerald-600 hover:bg-emerald-700 border-emerald-600"
                  >
                    Approve Restock
                  </Button>
                )}
                {detailItem.restockStatus === 'approved' && (
                  <Button
                    type="primary"
                    block
                    icon={<CheckOutlined />}
                    onClick={() => { setDetailModalOpen(false); handleCompleteClick(detailItem) }}
                  >
                    Complete Restock
                  </Button>
                )}
                <Button block icon={<EditOutlined />} onClick={() => { setDetailModalOpen(false); handleOpenEdit(detailItem) }}>
                  Edit Item
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </PageTransition>
  )
}
