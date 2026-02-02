/* eslint-disable import/order, sort-imports */
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import { Calendar } from "@package/ui/calendar"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Popover, PopoverContent, PopoverTrigger } from "@package/ui/popover"
import { cn } from "@package/utils"

import { formatDate } from "@/lib/buyerStatusAndDateUtils"

import { TimeSlotSelection } from "./TimeSlotSelection"

// Helper function to get the best default month for calendar
// If we're late in the month (after day 25), default to next month
// Otherwise, default to current month
function getDefaultMonth(): Date {
  const today = new Date()
  const dayOfMonth = today.getDate()

  // If we're after the 25th, default to next month for better UX
  if (dayOfMonth > 25) {
    return new Date(today.getFullYear(), today.getMonth() + 1, 1)
  }

  return today
}

type DeliveryDateAndTimeProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Control is provided by react-hook-form generics here
  control: any
  deliveryTimeStart: string
  deliveryTimeEnd: string
  isTimeSlotValid: boolean
  onTimeStartChange: (v: string) => void
  onTimeEndChange: (v: string) => void
}

export function DeliveryDateAndTime({
  control,
  deliveryTimeEnd,
  deliveryTimeStart,
  isTimeSlotValid,
  onTimeEndChange,
  onTimeStartChange,
}: DeliveryDateAndTimeProps) {
  const { t } = useTranslation("orderCreate")
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  return (
    <div className="space-y-5">
      <FormField
        control={control}
        name="deliveryDate"
        render={({ field }) => (
          <FormItem data-field="deliveryDate">
            <FormLabel className="text-sm font-medium">
              {t("deliveryDateAndTime.date")}
            </FormLabel>
            <FormControl>
              <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "h-12 w-full justify-start text-left font-normal",
                      !field.value && "text-muted-foreground"
                    )}
                  >
                    {field.value ? (
                      <span className="truncate">
                        {formatDate(field.value)}
                      </span>
                    ) : (
                      <span>{t("deliveryDateAndTime.pickADate")}</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    initialFocus
                    defaultMonth={getDefaultMonth()}
                    mode="single"
                    selected={field.value}
                    disabled={(date) => {
                      const today = new Date()
                      today.setHours(0, 0, 0, 0)
                      const dateToCheck = new Date(date)
                      dateToCheck.setHours(0, 0, 0, 0)
                      return dateToCheck < today
                    }}
                    onSelect={(date) => {
                      if (date) {
                        // Normalize date to midnight UTC to prevent timezone shift issues
                        // This ensures the selected calendar date is preserved
                        const normalizedDate = new Date(
                          Date.UTC(
                            date.getFullYear(),
                            date.getMonth(),
                            date.getDate(),
                            0,
                            0,
                            0,
                            0
                          )
                        )
                        field.onChange(normalizedDate)
                        setIsCalendarOpen(false)
                      } else {
                        field.onChange(date)
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="space-y-2">
        <TimeSlotSelection
          control={control}
          deliveryTimeEnd={deliveryTimeEnd}
          deliveryTimeStart={deliveryTimeStart}
          isTimeSlotSelected={Boolean(deliveryTimeStart && deliveryTimeEnd)}
          isTimeSlotValid={isTimeSlotValid}
          onTimeEndChange={onTimeEndChange}
          onTimeStartChange={onTimeStartChange}
        />
      </div>
    </div>
  )
}
