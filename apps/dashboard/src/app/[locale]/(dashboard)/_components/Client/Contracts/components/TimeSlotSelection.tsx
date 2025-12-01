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

import type { ContractInput } from "@package/validations"
import type { UseFormReturn } from "react-hook-form"

type TimeSlotSelectionProps = {
  form: UseFormReturn<ContractInput>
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
  form,
  isTimeSlotValid,
}: TimeSlotSelectionProps) {
  const deliveryTimeStart = form.watch("deliveryTimeSlotStart")
  const deliveryTimeEnd = form.watch("deliveryTimeSlotEnd")
  const isTimeSlotSelected = Boolean(deliveryTimeStart && deliveryTimeEnd)
  return (
    <div className="mt-4 grid grid-cols-2 gap-2 lg:gap-3">
      <FormField
        control={form.control}
        name="deliveryTimeSlotStart"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium lg:text-xs">
              Start Time
            </FormLabel>
            <Select value={field.value || ""} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  className="h-9 text-sm"
                  data-field="deliveryTimeSlotStart"
                  data-name="deliveryTimeSlotStart"
                >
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
        control={form.control}
        name="deliveryTimeSlotEnd"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium lg:text-xs">
              End Time
            </FormLabel>
            <Select value={field.value || ""} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  className="h-9 text-sm"
                  data-field="deliveryTimeSlotEnd"
                  data-name="deliveryTimeSlotEnd"
                >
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
