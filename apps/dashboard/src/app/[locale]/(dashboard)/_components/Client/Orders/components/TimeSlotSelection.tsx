/* eslint-disable import/order, sort-imports */
"use client"

import { useTranslation } from "react-i18next"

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
  const { t } = useTranslation("orderCreate")

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <FormField
          control={control}
          name="deliveryTimeSlotStart"
          render={({ field }) => (
            <FormItem data-field="deliveryTimeStart">
              <FormLabel className="text-sm font-medium">
                {t("deliveryDateAndTime.startTime")}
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
                    <SelectValue
                      placeholder={t("deliveryDateAndTime.startPlaceholder")}
                    />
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
              <FormLabel className="text-sm font-medium">
                {t("deliveryDateAndTime.endTime")}
              </FormLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  onTimeEndChange(value)
                }}
              >
                <FormControl>
                  <SelectTrigger className="h-12 text-sm">
                    <SelectValue
                      placeholder={t("deliveryDateAndTime.endPlaceholder")}
                    />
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
          {t("deliveryDateAndTime.timeSlotMinHours")}
        </p>
      )}
      {!isTimeSlotSelected && (
        <p className="text-xs text-muted-foreground">
          {t("deliveryDateAndTime.timeSlotHint")}
        </p>
      )}
    </div>
  )
}
