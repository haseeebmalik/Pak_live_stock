/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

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

type DeliveryScheduleSectionProps = {
  form: UseFormReturn<ContractInput>
  isTimeSlotValid: boolean
}

export function DeliveryScheduleSection({
  form,
  isTimeSlotValid,
}: DeliveryScheduleSectionProps) {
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
                <Popover>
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
                      disabled={(date) => date < new Date()}
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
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
                <Popover>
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
                      disabled={(date) => {
                        const startDate = form.watch("startDate")
                        return startDate ? date < startDate : date < new Date()
                      }}
                      onSelect={field.onChange}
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
