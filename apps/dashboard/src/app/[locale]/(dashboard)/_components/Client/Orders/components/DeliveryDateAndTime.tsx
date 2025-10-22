"use client"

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
  return (
    <div className="space-y-2 lg:col-span-1">
      <FormField
        control={control}
        name="deliveryDate"
        render={({ field }) => (
          <FormItem data-field="deliveryDate">
            <FormLabel className="text-sm lg:text-base">
              Preferred Delivery Date
            </FormLabel>
            <FormControl>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal text-sm lg:text-base",
                      !field.value && "text-muted-foreground"
                    )}
                  >
                    {field.value ? (
                      <span className="truncate">
                        {formatDate(field.value)}
                      </span>
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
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
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="lg:space-y-1">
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
