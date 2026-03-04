import { useState } from 'react'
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
