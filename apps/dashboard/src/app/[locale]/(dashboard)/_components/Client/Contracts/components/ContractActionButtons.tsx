"use client"

import { Button } from "@package/ui/button"
import { Bell, CalendarCheck } from "lucide-react"

import type { ContractDetails } from "@/lib/mock/contracts"
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime"

type ContractActionButtonsProps = {
  showSchedule: boolean
  setShowSchedule: (show: boolean) => void
  contract?: ContractDetails
  activeBidsCount: number
  locale: string
  router: AppRouterInstance
}

export function ContractActionButtons({
  showSchedule,
  setShowSchedule,
  contract,
  activeBidsCount,
  locale,
  router,
}: ContractActionButtonsProps) {
  const showBidsButton = Boolean(
    contract && contract.status === "CONTRACT_PENDING" && activeBidsCount > 0
  )
  const contractId = contract?.id
  return (
    <div className="flex flex-wrap gap-2">
      {showBidsButton && (
        <Button
          className="relative border-green-600 bg-green-600 text-white hover:border-green-700 hover:bg-green-700"
          size="sm"
          onClick={() =>
            contractId &&
            router.push(`/${locale}/client/contracts/${contractId}/negotiate`)
          }
        >
          <span className="relative mr-2 inline-flex">
            <Bell className="size-4" />
            <span className="absolute -right-2 -top-2 inline-flex items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-4 text-white">
              {activeBidsCount}
            </span>
          </span>
          View all bids
        </Button>
      )}
      <Button
        size="sm"
        variant="outline"
        onClick={() => setShowSchedule(!showSchedule)}
      >
        <CalendarCheck className="mr-2 size-4" />{" "}
        {showSchedule ? "Hide" : "View Schedule Orders"}
      </Button>
    </div>
  )
}
