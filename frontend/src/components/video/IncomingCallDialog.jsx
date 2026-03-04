import { Phone, PhoneOff } from 'lucide-react'
import { Modal, Button } from 'antd'
import { PhoneOutlined } from '@ant-design/icons'
import { motion } from 'framer-motion'

export function IncomingCallDialog({
  callerName,
  appointmentId,
  onAccept,
  onReject,
  open,
}) {
  return (
    <Modal
      open={open}
      closable={false}
      footer={null}
      centered
      width={400}
    >
      <div className="flex flex-col items-center gap-4 py-4">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="rounded-full bg-green-100 dark:bg-green-900/30 p-4"
        >
          <Phone className="h-8 w-8 text-green-600 dark:text-green-400" />
        </motion.div>
        <div className="text-center space-y-1">
          <p className="text-lg font-semibold text-slate-800 dark:text-white">{callerName} is calling...</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Appointment: {appointmentId}
          </p>
        </div>
      </div>

      <div className="flex justify-center gap-4 pb-2">
        <Button
          danger
          size="large"
          icon={<PhoneOff className="h-4 w-4" />}
          onClick={onReject}
          className="rounded-full"
        >
          Reject
        </Button>
        <Button
          type="primary"
          size="large"
          icon={<Phone className="h-4 w-4" />}
          onClick={onAccept}
          style={{ backgroundColor: '#16a34a', borderColor: '#16a34a' }}
          className="rounded-full"
        >
          Accept
        </Button>
      </div>
    </Modal>
  )
}
