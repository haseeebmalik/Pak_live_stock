"use client"

import { Button } from "@package/ui/button"
import { Calendar } from "@package/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@package/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { cn } from "@package/utils"
import { format } from "date-fns"

import type { $Enums } from "@package/db"

type DeliveryFrequency = $Enums.DeliveryFrequency

type DeliveryScheduleSectionProps = {
  frequency: DeliveryFrequency
  setFrequency: (frequency: DeliveryFrequency) => void
  startDate: Date | undefined
  setStartDate: (date: Date | undefined) => void
  endDate: Date | undefined
  setEndDate: (date: Date | undefined) => void
}

export function DeliveryScheduleSection({
  frequency,
  setFrequency,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
}: DeliveryScheduleSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Delivery Schedule</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <div>Frequency</div>
            <Select
              value={frequency}
              onValueChange={(v) => setFrequency(v as DeliveryFrequency)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select frequency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DAILY">Daily</SelectItem>
                <SelectItem value="EVERY_2_DAYS">Every 2 days</SelectItem>
                <SelectItem value="EVERY_3_DAYS">Every 3 days</SelectItem>
                <SelectItem value="WEEKLY">Weekly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <div>Start Date</div>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !startDate && "text-muted-foreground"
                  )}
                >
                  {startDate ? (
                    format(startDate, "PPP")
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
                  selected={startDate}
                  onSelect={(date) => setStartDate(date)}
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2">
            <div>End Date</div>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !endDate && "text-muted-foreground"
                  )}
                >
                  {endDate ? format(endDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  initialFocus
                  mode="single"
                  selected={endDate}
                  disabled={(date) =>
                    startDate ? date < startDate : date < new Date()
                  }
                  onSelect={(date) => setEndDate(date)}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="time-start">Time Slot Start</Label>
            <Input defaultValue="08:00" id="time-start" type="time" />
          </div>
          <div>
            <Label htmlFor="time-end">Time Slot End</Label>
            <Input defaultValue="10:00" id="time-end" type="time" />
          </div>
          <div>
            <Label htmlFor="timezone">Timezone</Label>
            <Input defaultValue="PKT" id="timezone" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
