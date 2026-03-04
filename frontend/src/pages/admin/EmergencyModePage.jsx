import { useState } from 'react'
import { AlertTriangle, ShieldAlert, ShieldOff, Info, Bed, Bell } from 'lucide-react'
import { Button, Alert } from 'antd'
import { motion } from 'framer-motion'
import PageTransition from '@/components/common/PageTransition'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { adminService } from '@/services/adminService'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function EmergencyModePage() {
  const [emergencyActive, setEmergencyActive] = useState(false)
  const [activateDialogOpen, setActivateDialogOpen] = useState(false)
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false)

  const handleActivate = async () => {
    try {
      const result = await adminService.activateEmergency()
      setEmergencyActive(true)
      toast.success(`Emergency mode activated! ${result?.bedsReleased || 0} beds released.`)
    } catch { toast.error('Failed to activate emergency mode'); throw new Error('Failed') }
  }

  const handleDeactivate = async () => {
    try { await adminService.deactivateEmergency(); setEmergencyActive(false); toast.success('Emergency mode deactivated') }
    catch { toast.error('Failed to deactivate emergency mode'); throw new Error('Failed') }
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Emergency Mode</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Emergency controls and alerts</p>
        </div>

        <motion.div
          className={cn(
            'glass-card border-2 p-8 flex flex-col items-center text-center gap-4',
            emergencyActive ? 'border-red-500 bg-red-50/50 dark:bg-red-900/20' : 'border-green-500 bg-green-50/50 dark:bg-green-900/20'
          )}
          animate={emergencyActive ? { boxShadow: ['0 0 0 0 rgba(239,68,68,0)', '0 0 30px 10px rgba(239,68,68,0.15)', '0 0 0 0 rgba(239,68,68,0)'] } : {}}
          transition={emergencyActive ? { duration: 2, repeat: Infinity } : {}}
        >
          <motion.div
            className={cn('rounded-full p-6', emergencyActive ? 'bg-red-100 dark:bg-red-900/40' : 'bg-green-100 dark:bg-green-900/40')}
            animate={emergencyActive ? { scale: [1, 1.1, 1] } : {}}
            transition={emergencyActive ? { duration: 2, repeat: Infinity } : {}}
          >
            {emergencyActive
              ? <ShieldAlert className="h-12 w-12 text-red-600 dark:text-red-400" />
              : <ShieldOff className="h-12 w-12 text-green-600 dark:text-green-400" />
            }
          </motion.div>
          <div>
            <h2 className={cn('text-2xl font-bold', emergencyActive ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400')}>
              {emergencyActive ? 'EMERGENCY MODE ACTIVE' : 'Normal Operations'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              {emergencyActive ? 'Emergency protocols are in effect. All maintenance beds have been released.' : 'Hospital is operating under normal conditions.'}
            </p>
          </div>

          {emergencyActive ? (
            <Button size="large" icon={<ShieldOff className="h-5 w-5" />} onClick={() => setDeactivateDialogOpen(true)}>
              Deactivate Emergency Mode
            </Button>
          ) : (
            <Button type="primary" danger size="large" icon={<ShieldAlert className="h-5 w-5" />} onClick={() => setActivateDialogOpen(true)}>
              Activate Emergency Mode
            </Button>
          )}
        </motion.div>

        {emergencyActive && (
          <Alert type="error" showIcon icon={<AlertTriangle className="h-4 w-4" />}
            message="Emergency Mode Active"
            description="All maintenance beds in the Emergency ward have been released as available. All doctors and lab technicians have been notified. Urgent tests will be prioritized."
          />
        )}

        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
            <Info className="h-5 w-5 text-blue-600" /> What Emergency Mode Does
          </h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Bed className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
              <div><p className="font-medium text-slate-800 dark:text-white">Releases Maintenance Beds</p><p className="text-sm text-slate-500 dark:text-slate-400">All beds in the Emergency ward that are under maintenance will become available immediately.</p></div>
            </div>
            <div className="flex items-start gap-3">
              <Bell className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
              <div><p className="font-medium text-slate-800 dark:text-white">Broadcasts Alerts</p><p className="text-sm text-slate-500 dark:text-slate-400">All doctors are notified to report to their stations. Lab technicians are alerted to prioritize urgent tests.</p></div>
            </div>
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
              <div><p className="font-medium text-slate-800 dark:text-white">Use with Caution</p><p className="text-sm text-slate-500 dark:text-slate-400">Emergency mode should only be activated during genuine emergencies. Deactivation resumes normal operations.</p></div>
            </div>
          </div>
        </div>

        <ConfirmDialog open={activateDialogOpen} onOpenChange={setActivateDialogOpen} title="Activate Emergency Mode" description="This will release all maintenance emergency beds and notify all staff immediately. This action should only be used during genuine emergencies. Continue?" confirmText="Activate Emergency" variant="destructive" onConfirm={handleActivate} />
        <ConfirmDialog open={deactivateDialogOpen} onOpenChange={setDeactivateDialogOpen} title="Deactivate Emergency Mode" description="This will end emergency mode and notify staff to resume normal operations." confirmText="Deactivate" variant="default" onConfirm={handleDeactivate} />
      </div>
    </PageTransition>
  )
}
