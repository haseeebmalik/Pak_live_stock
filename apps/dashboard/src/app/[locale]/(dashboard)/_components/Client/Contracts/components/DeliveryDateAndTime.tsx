"use client"

import type { ContractInput } from "@package/validations"
import type { UseFormReturn } from "react-hook-form"

import { TimeSlotSelection } from "./TimeSlotSelection"

type DeliveryDateAndTimeProps = {
  form: UseFormReturn<ContractInput>
  isTimeSlotValid: boolean
}

export function DeliveryDateAndTime({
  form,
  isTimeSlotValid,
}: DeliveryDateAndTimeProps) {
  return (
    <div className="space-y-2 lg:col-span-1">
      <div className="space-y-2">
        <div className="text-sm font-medium lg:text-base">
          Delivery Time Slot
        </div>
      </div>

      <div className="lg:space-y-1">
        <TimeSlotSelection form={form} isTimeSlotValid={isTimeSlotValid} />
      </div>
    </div>
  )
}
