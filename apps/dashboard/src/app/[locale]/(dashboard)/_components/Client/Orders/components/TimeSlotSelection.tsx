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
    <div className="mt-4 grid grid-cols-2 gap-2 lg:gap-3">
      <FormField
        control={control}
        name="deliveryTimeSlotStart"
        render={({ field }) => (
          <FormItem data-field="deliveryTimeStart">
            <FormLabel className="text-sm lg:text-xs">Start Time</FormLabel>
            <Select
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value)
                onTimeStartChange(value)
              }}
            >
              <FormControl>
                <SelectTrigger className="h-9 text-sm">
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
            <FormLabel className="text-sm lg:text-xs">End Time</FormLabel>
            <Select
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value)
                onTimeEndChange(value)
              }}
            >
              <FormControl>
                <SelectTrigger className="h-9 text-sm">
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

      {isTimeSlotSelected && !isTimeSlotValid && (
        <p className="col-span-2 mt-1 text-xs font-medium text-red-600">
          Time slot must be at least 2 hours.
        </p>
      )}
      {!isTimeSlotSelected && (
        <p className="col-span-2 mt-1 text-xs text-muted-foreground">
          Choose start and end times (e.g., 8:00 AM – 10:00 AM).
        </p>
      )}
    </div>
  )
}
