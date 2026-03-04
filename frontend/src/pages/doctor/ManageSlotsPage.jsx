import { useState, useEffect, useCallback } from 'react'
import { Clock, Plus, X, Save, Loader2, CalendarDays, RefreshCw } from 'lucide-react'
import { Button, Tag } from 'antd'
import { motion } from 'framer-motion'
import PageTransition from '@/components/common/PageTransition'
import { PageLoader } from '@/components/common/PageLoader'
import { AnimatedList, AnimatedListItem } from '@/components/common/AnimatedList'
import { cardHover } from '@/config/motionVariants'
import { doctorService } from '@/services/doctorService'
import toast from 'react-hot-toast'

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function initGrouped(availableSlots = []) {
  const grouped = {}
  DAYS_OF_WEEK.forEach((day) => { grouped[day] = [] })
  availableSlots.forEach((slot) => {
    if (grouped[slot.day]) {
      grouped[slot.day].push({ startTime: slot.startTime, endTime: slot.endTime })
    }
  })
  DAYS_OF_WEEK.forEach((day) => {
    grouped[day].sort((a, b) => a.startTime.localeCompare(b.startTime))
  })
  return grouped
}

export default function ManageSlotsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [slots, setSlots] = useState(() => initGrouped())
  const [newSlot, setNewSlot] = useState({})
  const [hasChanges, setHasChanges] = useState(false)
  const [fetchError, setFetchError] = useState(false)

  const fetchSlots = useCallback(async () => {
    try {
      setLoading(true)
      setFetchError(false)
      const profile = await doctorService.getProfile()
      const availableSlots = profile?.availableSlots || []
      setSlots(initGrouped(availableSlots))
      setHasChanges(false)
    } catch (error) {
      setFetchError(true)
      toast.error(error?.response?.data?.message || 'Failed to load slots.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchSlots() }, [fetchSlots])

  const handleAddSlot = (day) => {
    const start = newSlot[day]?.startTime
    const end = newSlot[day]?.endTime
    if (!start || !end) { toast.error('Please select both start and end time'); return }
    if (start >= end) { toast.error('Start time must be before end time'); return }
    if (slots[day]?.some((s) => s.startTime === start && s.endTime === end)) { toast.error('This time slot already exists for ' + day); return }
    if (slots[day]?.some((s) => start < s.endTime && end > s.startTime)) { toast.error('This slot overlaps with an existing slot on ' + day); return }

    setSlots((prev) => {
      const updated = [...prev[day], { startTime: start, endTime: end }]
      updated.sort((a, b) => a.startTime.localeCompare(b.startTime))
      return { ...prev, [day]: updated }
    })
    setNewSlot((prev) => ({ ...prev, [day]: { startTime: '', endTime: '' } }))
    setHasChanges(true)
  }

  const handleRemoveSlot = (day, index) => {
    setSlots((prev) => ({ ...prev, [day]: prev[day].filter((_, i) => i !== index) }))
    setHasChanges(true)
  }

  const handleNewSlotChange = (day, field, value) => {
    setNewSlot((prev) => ({ ...prev, [day]: { ...prev[day], [field]: value } }))
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const allSlots = []
      DAYS_OF_WEEK.forEach((day) => {
        slots[day]?.forEach((slot) => { allSlots.push({ day, startTime: slot.startTime, endTime: slot.endTime }) })
      })
      await doctorService.updateSlots(allSlots)
      toast.success('Slots saved successfully')
      const profile = await doctorService.getProfile()
      setSlots(initGrouped(profile?.availableSlots || []))
      setHasChanges(false)
      setFetchError(false)
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to save slots.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />

  const totalSlots = DAYS_OF_WEEK.reduce((sum, day) => sum + (slots[day]?.length || 0), 0)

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Manage Slots</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Configure your appointment time slots for each day</p>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && <Tag color="orange">Unsaved changes</Tag>}
            <Button icon={<RefreshCw className="h-4 w-4" />} onClick={fetchSlots} disabled={loading || saving} />
            <Button type="primary" onClick={handleSave} disabled={saving} loading={saving} icon={<Save className="h-4 w-4" />}>
              Save All Slots
            </Button>
          </div>
        </div>

        {fetchError && (
          <div className="rounded-xl border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/50 p-3 text-sm text-orange-800 dark:text-orange-200">
            Could not load existing slots from server. You can still add slots and save.
          </div>
        )}

        <p className="text-sm text-slate-500 dark:text-slate-400">
          {totalSlots} total slot{totalSlots !== 1 ? 's' : ''} configured across all days.
        </p>

        {/* Day Cards */}
        <AnimatedList className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {DAYS_OF_WEEK.map((day) => (
            <AnimatedListItem key={day}>
              <motion.div className="glass-card p-5" variants={cardHover} whileHover="hover">
                <div className="flex items-center gap-2 mb-3">
                  <CalendarDays className="h-4 w-4 text-blue-600" />
                  <h3 className="text-base font-semibold text-slate-800 dark:text-white">{day}</h3>
                  <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">
                    {slots[day]?.length || 0} slot{slots[day]?.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {/* Existing Slots */}
                {slots[day]?.length > 0 ? (
                  <div className="space-y-2 mb-3">
                    {slots[day].map((slot, index) => (
                      <div
                        key={`${slot.startTime}-${slot.endTime}`}
                        className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 px-3 py-2"
                      >
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span className="font-medium text-slate-800 dark:text-slate-200">{slot.startTime}</span>
                          <span className="text-slate-400">-</span>
                          <span className="font-medium text-slate-800 dark:text-slate-200">{slot.endTime}</span>
                        </div>
                        <Button type="text" size="small" icon={<X className="h-3.5 w-3.5" />} onClick={() => handleRemoveSlot(day, index)} disabled={saving} danger />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-2 mb-3">No slots configured</p>
                )}

                {/* Add Slot Form */}
                <div className="flex items-end gap-2 border-t border-slate-200 dark:border-slate-700 pt-3">
                  <div className="flex-1 space-y-1">
                    <label className="text-xs text-slate-500 dark:text-slate-400">Start</label>
                    <input
                      type="time"
                      value={newSlot[day]?.startTime || ''}
                      onChange={(e) => handleNewSlotChange(day, 'startTime', e.target.value)}
                      className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 px-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <label className="text-xs text-slate-500 dark:text-slate-400">End</label>
                    <input
                      type="time"
                      value={newSlot[day]?.endTime || ''}
                      onChange={(e) => handleNewSlotChange(day, 'endTime', e.target.value)}
                      className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 px-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    />
                  </div>
                  <Button size="small" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => handleAddSlot(day)} disabled={saving} className="h-9" />
                </div>
              </motion.div>
            </AnimatedListItem>
          ))}
        </AnimatedList>
      </div>
    </PageTransition>
  )
}
