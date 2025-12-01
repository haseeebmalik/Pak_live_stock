"use client"

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"

import type { OrderInput } from "@package/validations"
import type { Control } from "react-hook-form"

type TimeSlotSelectionProps = {
  deliveryTimeStart?: string
  deliveryTimeEnd?: string
  control: Control<OrderInput>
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
  control,
  onTimeStartChange,
  onTimeEndChange,
  isTimeSlotSelected,
  isTimeSlotValid,
}: TimeSlotSelectionProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <FormField
          control={control}
          name="deliveryTimeSlotStart"
          render={({ field }) => (
            <FormItem data-field="deliveryTimeStart">
              <FormLabel className="text-sm font-medium">
                Start Time *
              </FormLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  onTimeStartChange(value)
                }}
              >
                <FormControl>
                  <SelectTrigger className="h-12 text-sm">
                    <SelectValue placeholder="Start" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {TIME_OPTIONS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="deliveryTimeSlotEnd"
          render={({ field }) => (
            <FormItem data-field="deliveryTimeEnd">
              <FormLabel className="text-sm font-medium">End Time *</FormLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  onTimeEndChange(value)
                }}
              >
                <FormControl>
                  <SelectTrigger className="h-12 text-sm">
                    <SelectValue placeholder="End" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {TIME_OPTIONS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {isTimeSlotSelected && !isTimeSlotValid && (
        <p className="text-xs font-medium text-destructive">
          Time slot must be at least 2 hours.
        </p>
      )}
      {!isTimeSlotSelected && (
        <p className="text-xs text-muted-foreground">
          Choose start and end times (e.g., 8:00 AM – 10:00 AM).
        </p>
      )}
    </div>
  )
}
