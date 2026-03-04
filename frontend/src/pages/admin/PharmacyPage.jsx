import { useState, useEffect, useCallback } from 'react'
import { Pill, Plus, AlertTriangle, Edit, Trash2, Package } from 'lucide-react'
import { Button, Input, Select, Switch, Modal, Table as AntTable, Tag } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import PageTransition from '@/components/common/PageTransition'
import { StatsCard } from '@/components/common/StatsCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PageLoader } from '@/components/common/PageLoader'
import { EmptyState } from '@/components/common/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { SearchInput } from '@/components/common/SearchInput'
import { medicineService } from '@/services/medicineService'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const { TextArea } = Input
const CATEGORIES = ['antibiotic', 'painkiller', 'antiviral', 'antifungal', 'vitamin', 'supplement', 'antiseptic', 'other']
const UNITS = ['tablet', 'capsule', 'ml', 'mg', 'bottle', 'strip', 'vial', 'tube']

const emptyForm = { name: '', genericName: '', category: '', manufacturer: '', price: '', stock: '', lowStockThreshold: '20', unit: 'tablet', requiresPrescription: true, description: '' }

export default function PharmacyPage() {
  const [loading, setLoading] = useState(true)
  const [medicines, setMedicines] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [lowStockCount, setLowStockCount] = useState(0)
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingMedicine, setEditingMedicine] = useState(null)
  const [formData, setFormData] = useState({ ...emptyForm })
  const [formLoading, setFormLoading] = useState(false)
  const [restockDialogOpen, setRestockDialogOpen] = useState(false)
  const [restockMedicine, setRestockMedicine] = useState(null)
  const [restockQty, setRestockQty] = useState('')
  const [restockLoading, setRestockLoading] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [medicineToDelete, setMedicineToDelete] = useState(null)

  const fetchMedicines = useCallback(async () => {
    try { setLoading(true); const params = { page, limit: 20 }; if (search) params.search = search; if (category !== 'all') params.category = category; const data = await medicineService.getAll(params); setMedicines(data?.medicines || []); setTotal(data?.total || 0); setPages(data?.pages || 1) }
    catch { toast.error('Failed to load medicines') }
    finally { setLoading(false) }
  }, [page, search, category])

  const fetchLowStock = async () => { try { const data = await medicineService.getLowStock(); setLowStockCount(Array.isArray(data) ? data.length : 0) } catch {} }

  useEffect(() => { fetchMedicines() }, [fetchMedicines])
  useEffect(() => { fetchLowStock() }, [])
  useEffect(() => { setPage(1) }, [search, category])

  const updateField = (field, value) => setFormData(prev => ({ ...prev, [field]: value }))

  const handleAddClick = () => { setEditingMedicine(null); setFormData({ ...emptyForm }); setFormDialogOpen(true) }
  const handleEditClick = (med) => { setEditingMedicine(med); setFormData({ name: med.name || '', genericName: med.genericName || '', category: med.category || '', manufacturer: med.manufacturer || '', price: String(med.price ?? ''), stock: String(med.stock ?? ''), lowStockThreshold: String(med.lowStockThreshold ?? 20), unit: med.unit || 'tablet', requiresPrescription: med.requiresPrescription ?? true, description: med.description || '' }); setFormDialogOpen(true) }

  const handleFormSubmit = async () => {
    if (!formData.name || !formData.price) { toast.error('Name and price are required'); return }
    try { setFormLoading(true); const payload = { ...formData, price: Number(formData.price), stock: Number(formData.stock) || 0, lowStockThreshold: Number(formData.lowStockThreshold) || 20 }; if (editingMedicine) { await medicineService.update(editingMedicine._id, payload); toast.success('Medicine updated') } else { await medicineService.create(payload); toast.success('Medicine added') }; setFormDialogOpen(false); fetchMedicines(); fetchLowStock() }
    catch { toast.error(editingMedicine ? 'Failed to update medicine' : 'Failed to add medicine') }
    finally { setFormLoading(false) }
  }

  const handleRestockClick = (med) => { setRestockMedicine(med); setRestockQty(''); setRestockDialogOpen(true) }
  const handleRestock = async () => {
    const qty = Number(restockQty); if (!qty || qty <= 0) { toast.error('Enter a valid quantity'); return }
    try { setRestockLoading(true); await medicineService.restock(restockMedicine._id, qty); toast.success(`Restocked ${qty} ${restockMedicine.unit || 'units'}`); setRestockDialogOpen(false); fetchMedicines(); fetchLowStock() }
    catch { toast.error('Failed to restock') }
    finally { setRestockLoading(false) }
  }

  const handleDeleteConfirm = async () => {
    try { await medicineService.remove(medicineToDelete._id); toast.success('Medicine deleted'); fetchMedicines(); fetchLowStock() }
    catch { toast.error('Failed to delete medicine'); throw new Error('Failed') }
  }

  if (loading && medicines.length === 0) return <PageLoader />

  const columns = [
    { title: 'Name', key: 'name', render: (_, med) => (<div><p className="font-medium text-slate-800 dark:text-white">{med.name}</p>{med.genericName && <p className="text-xs text-slate-500 dark:text-slate-400">{med.genericName}</p>}</div>) },
    { title: 'Category', dataIndex: 'category', key: 'category', render: (val) => <span className="capitalize">{val || '-'}</span> },
    { title: 'Stock', key: 'stock', render: (_, med) => { const isLow = med.stock < (med.lowStockThreshold || 20); return <span className={cn(isLow && 'text-red-600 dark:text-red-400 font-semibold')}>{med.stock} {med.unit || ''}</span> } },
    { title: 'Price', dataIndex: 'price', key: 'price', render: (val) => `$${val?.toFixed(2)}` },
    { title: 'Status', key: 'status', render: (_, med) => { const isLow = med.stock < (med.lowStockThreshold || 20); return isLow ? <Tag color="red">Low Stock</Tag> : <Tag color="green">In Stock</Tag> } },
    { title: 'Actions', key: 'actions', align: 'right', render: (_, med) => (
      <div className="flex items-center justify-end gap-1">
        <Button size="small" onClick={() => handleRestockClick(med)}>Restock</Button>
        <Button type="text" size="small" icon={<Edit className="h-4 w-4" />} onClick={() => handleEditClick(med)} />
        <Button type="text" size="small" icon={<Trash2 className="h-4 w-4" />} danger onClick={() => { setMedicineToDelete(med); setDeleteDialogOpen(true) }} />
      </div>
    )},
  ]

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><h1 className="text-2xl font-bold text-slate-800 dark:text-white">Pharmacy</h1><p className="text-slate-500 dark:text-slate-400 mt-1">Medicine inventory management</p></div>
          <Button type="primary" icon={<Plus className="h-4 w-4" />} onClick={handleAddClick}>Add Medicine</Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatsCard title="Total Medicines" value={total} icon={Pill} />
          <StatsCard title="Low Stock Alerts" value={lowStockCount} icon={AlertTriangle} className={lowStockCount > 0 ? 'border-l-4 border-l-red-500' : ''} />
          <StatsCard title="Categories" value={CATEGORIES.length} icon={Package} />
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <SearchInput value={search} onChange={setSearch} placeholder="Search medicines..." className="w-full sm:w-64" />
          <Select value={category} onChange={setCategory} className="w-full sm:w-[180px]" options={[{ value: 'all', label: 'All Categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))]} />
        </div>

        {medicines.length === 0 ? (
          <EmptyState icon={Pill} title="No medicines found" description="Try adjusting your search or add a new medicine." action={<Button onClick={handleAddClick}>Add Medicine</Button>} />
        ) : (
          <div className="glass-card p-0 overflow-hidden">
            <AntTable columns={columns} dataSource={medicines} rowKey="_id" pagination={{ current: page, pageSize: 20, total, onChange: (p) => setPage(p) }} scroll={{ x: 700 }} size="middle" />
          </div>
        )}

        {/* Add/Edit Modal */}
        <Modal open={formDialogOpen} onCancel={() => setFormDialogOpen(false)} title={editingMedicine ? 'Edit Medicine' : 'Add Medicine'} onOk={handleFormSubmit} confirmLoading={formLoading} okText={editingMedicine ? 'Update' : 'Add Medicine'} width={600}>
          <div className="grid gap-4 py-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Name *</label><Input value={formData.name} onChange={(e) => updateField('name', e.target.value)} placeholder="Medicine name" /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Generic Name</label><Input value={formData.genericName} onChange={(e) => updateField('genericName', e.target.value)} placeholder="Generic name" /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Category</label><Select value={formData.category || undefined} onChange={(v) => updateField('category', v)} placeholder="Select category" className="w-full" options={CATEGORIES.map((c) => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))} /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Manufacturer</label><Input value={formData.manufacturer} onChange={(e) => updateField('manufacturer', e.target.value)} placeholder="Manufacturer" /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Price ($) *</label><Input type="number" min="0" step="0.01" value={formData.price} onChange={(e) => updateField('price', e.target.value)} placeholder="0.00" /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Stock</label><Input type="number" min="0" value={formData.stock} onChange={(e) => updateField('stock', e.target.value)} placeholder="0" /></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Low Threshold</label><Input type="number" min="0" value={formData.lowStockThreshold} onChange={(e) => updateField('lowStockThreshold', e.target.value)} placeholder="20" /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Unit</label><Select value={formData.unit} onChange={(v) => updateField('unit', v)} className="w-full" options={UNITS.map((u) => ({ value: u, label: u.charAt(0).toUpperCase() + u.slice(1) }))} /></div>
              <div className="flex items-center gap-3 pt-6"><Switch checked={formData.requiresPrescription} onChange={(v) => updateField('requiresPrescription', v)} /><label className="text-sm text-slate-700 dark:text-slate-300">Requires Prescription</label></div>
            </div>
            <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label><TextArea value={formData.description} onChange={(e) => updateField('description', e.target.value)} placeholder="Optional description..." rows={2} /></div>
          </div>
        </Modal>

        {/* Restock Modal */}
        <Modal open={restockDialogOpen} onCancel={() => setRestockDialogOpen(false)} title={`Restock: ${restockMedicine?.name}`} onOk={handleRestock} confirmLoading={restockLoading} okText="Restock">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">Current stock: {restockMedicine?.stock} {restockMedicine?.unit || 'units'}</p>
          <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Quantity to Add</label><Input type="number" min="1" value={restockQty} onChange={(e) => setRestockQty(e.target.value)} placeholder="Enter quantity" /></div>
        </Modal>

        <ConfirmDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} title="Delete Medicine" description={`Are you sure you want to delete "${medicineToDelete?.name}"? This action cannot be undone.`} confirmText="Delete" variant="destructive" onConfirm={handleDeleteConfirm} />
      </div>
    </PageTransition>
  )
}
