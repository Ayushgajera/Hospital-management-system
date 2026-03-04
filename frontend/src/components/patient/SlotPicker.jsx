import { Button } from 'antd'
import { cn } from '@/lib/utils'

export function SlotPicker({ slots, bookedSlots = [], selectedSlot, onSelect }) {
  if (!slots?.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">No slots available for this date.</p>
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
      {slots.map((slot) => {
        const isBooked = bookedSlots.includes(slot.startTime)
        const isSelected = selectedSlot?.startTime === slot.startTime

        return (
          <Button
            key={slot.startTime}
            type={isSelected ? 'primary' : 'default'}
            size="small"
            disabled={isBooked}
            onClick={() => onSelect(slot)}
            className={cn('text-xs', isBooked && 'opacity-50 line-through')}
          >
            {slot.startTime} - {slot.endTime}
          </Button>
        )
      })}
    </div>
  )
}
