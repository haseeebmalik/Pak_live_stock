/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Calendar } from "@package/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Popover, PopoverContent, PopoverTrigger } from "@package/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { cn } from "@package/utils"

import type { ContractInput } from "@package/validations"
import type { UseFormReturn } from "react-hook-form"

import { formatDate } from "@/lib/buyerStatusAndDateUtils"

import { DeliveryDateAndTime } from "./DeliveryDateAndTime"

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

type DeliveryScheduleSectionProps = {
  form: UseFormReturn<ContractInput>
  isTimeSlotValid: boolean
}

export function DeliveryScheduleSection({
  form,
  isTimeSlotValid,
}: DeliveryScheduleSectionProps) {
  const [isStartDateOpen, setIsStartDateOpen] = useState(false)
  const [isEndDateOpen, setIsEndDateOpen] = useState(false)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Delivery Schedule</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField
            control={form.control}
            name="deliveryFrequency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Frequency</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger
                      data-field="deliveryFrequency"
                      data-name="deliveryFrequency"
                    >
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="DAILY">Daily</SelectItem>
                    <SelectItem value="WEEKLY">Weekly</SelectItem>
                    <SelectItem value="MONTHLY">Monthly</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Date</FormLabel>
                <Popover
                  open={isStartDateOpen}
                  onOpenChange={setIsStartDateOpen}
                >
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        data-field="startDate"
                        data-name="startDate"
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          formatDate(field.value)
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </FormControl>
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
                          setIsStartDateOpen(false)
                        } else {
                          field.onChange(date)
                        }
                      }}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="endDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>End Date</FormLabel>
                <Popover open={isEndDateOpen} onOpenChange={setIsEndDateOpen}>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        data-field="endDate"
                        data-name="endDate"
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          formatDate(field.value)
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      initialFocus
                      mode="single"
                      selected={field.value}
                      defaultMonth={
                        form.watch("startDate") || getDefaultMonth()
                      }
                      disabled={(date) => {
                        const startDate = form.watch("startDate")
                        const today = new Date()
                        today.setHours(0, 0, 0, 0)
                        const dateToCheck = new Date(date)
                        dateToCheck.setHours(0, 0, 0, 0)
                        if (startDate) {
                          const start = new Date(startDate)
                          start.setHours(0, 0, 0, 0)
                          return dateToCheck < start
                        }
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
                          setIsEndDateOpen(false)
                        } else {
                          field.onChange(date)
                        }
                      }}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <DeliveryDateAndTime form={form} isTimeSlotValid={isTimeSlotValid} />
      </CardContent>
    </Card>
  )
}
