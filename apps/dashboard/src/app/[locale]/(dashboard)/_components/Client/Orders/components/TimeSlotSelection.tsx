"use client"

import { Label } from "@package/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"

type TimeSlotSelectionProps = {
  deliveryTimeStart?: string
  deliveryTimeEnd?: string
  onTimeStartChange: (value: string) => void
  onTimeEndChange: (value: string) => void
  isTimeSlotSelected: boolean
  isTimeSlotValid: boolean
}

// Time slot options (hourly) in 24h values with AM/PM labels
const TIME_OPTIONS = Array.from({ length: 24 }, (_, h) => {
  const value = `${String(h).padStart(2, "0")}:00`
  const hour12 = ((h + 11) % 12) + 1
  const ampm = h < 12 ? "AM" : "PM"
  const label = `${hour12}:00 ${ampm}`
  return { value, label }
})

export function TimeSlotSelection({
  deliveryTimeStart,
  deliveryTimeEnd,
  onTimeStartChange,
  onTimeEndChange,
  isTimeSlotSelected,
  isTimeSlotValid,
}: TimeSlotSelectionProps) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3">
      <div className="space-y-2">
        <Label htmlFor="timeStart">Time Slot Start</Label>
        <Select value={deliveryTimeStart} onValueChange={onTimeStartChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select start" />
          </SelectTrigger>
          <SelectContent>
            {TIME_OPTIONS.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="timeEnd">Time Slot End</Label>
        <Select value={deliveryTimeEnd} onValueChange={onTimeEndChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select end" />
          </SelectTrigger>
          <SelectContent>
            {TIME_OPTIONS.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {isTimeSlotSelected && !isTimeSlotValid && (
        <p className="mt-2 text-xs font-medium text-red-600">
          Time slot must be at least 2 hours.
        </p>
      )}
      {!isTimeSlotSelected && (
        <p className="mt-2 text-xs text-muted-foreground">
          Choose a start and end time (e.g., 8:00 AM – 10:00 AM).
        </p>
      )}
    </div>
  )
}
