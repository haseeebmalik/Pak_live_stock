"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent } from "@package/ui/card"
import { Star } from "lucide-react"

import type { ContractBid as MockContractBid } from "@/lib/mock/contracts"

import {
  getContractBidBadgeClass,
  getContractBidExpirationBanner,
  getContractBidStatusText,
} from "@/lib/buyerStatusAndDateUtils"

type ContractBid = MockContractBid

type ContractBidCardProps = {
  bid: ContractBid
  isSelected: boolean
  onSelect: (bid: ContractBid) => void
  unitLabel?: string
}

export function ContractBidCard({
  bid,
  isSelected,
  onSelect,
  unitLabel = "unit",
}: ContractBidCardProps): JSX.Element {
  const extra = bid as unknown as {
    agreesWithBuyerDates?: boolean
    proposedStartDate?: string
    proposedEndDate?: string
    proposedDeliveryTimeSlot?: {
      startTime: string
      endTime: string
      timezone: string
    }
  }

  return (
    <Card
      className={`cursor-pointer ${isSelected ? "border-primary" : ""}`}
      onClick={() => onSelect(bid)}
    >
      <CardContent className="p-4">
        <div className="mb-2 flex items-start justify-between">
          <h4 className="font-semibold">{bid.farmName}</h4>
          <div className="text-right">
            <Badge className={getContractBidBadgeClass(bid.status)}>
              {getContractBidStatusText(bid.status)}
            </Badge>
          </div>
        </div>

        <div className="space-y-2">
          {Number.isFinite(bid.pricePerUnit) && (
            <div className="grid grid-cols-1 gap-2 rounded bg-gray-50 p-2">
              <div className="text-center">
                <p className="text-xs text-muted-foreground">
                  Seller&apos;s Offer
                </p>
                <p className="text-sm font-bold text-blue-600">
                  PKR {bid.pricePerUnit}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  /{unitLabel}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-1 border-t pt-2 text-sm text-muted-foreground">
            {Number.isFinite(bid.totalContractValue) && (
              <div className="flex justify-between">
                <span>Total Contract:</span>
                <span className="font-medium text-gray-900">
                  PKR {bid.totalContractValue.toLocaleString()}
                </span>
              </div>
            )}
            {extra.agreesWithBuyerDates ? (
              <div className="flex justify-between">
                <span>Dates:</span>
                <span className="font-medium text-gray-900">
                  Agrees with buyer
                </span>
              </div>
            ) : (
              <>
                {extra.proposedStartDate && (
                  <div className="flex justify-between">
                    <span>Proposed Start:</span>
                    <span className="font-medium text-gray-900">
                      {extra.proposedStartDate}
                    </span>
                  </div>
                )}
                {extra.proposedEndDate && (
                  <div className="flex justify-between">
                    <span>Proposed End:</span>
                    <span className="font-medium text-gray-900">
                      {extra.proposedEndDate}
                    </span>
                  </div>
                )}
                {extra.proposedDeliveryTimeSlot && (
                  <div className="flex justify-between">
                    <span>Time Slot:</span>
                    <span className="font-medium text-gray-900">
                      {extra.proposedDeliveryTimeSlot.startTime} -{" "}
                      {extra.proposedDeliveryTimeSlot.endTime}{" "}
                      {extra.proposedDeliveryTimeSlot.timezone}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </CardContent>
      {bid.status === "CONTRACT_BID_PENDING" && (
        <div className="px-4 pb-3">
          <div className="mb-1 flex w-full items-center justify-center gap-1 text-xs text-muted-foreground">
            <Star className="size-4 fill-yellow-400 text-yellow-500" />
            <span>{bid.farmRating.toFixed(1)}</span>
          </div>
          {(() => {
            const banner = getContractBidExpirationBanner(
              bid.status,
              bid.expiresAt,
              { expiresAtIso: bid.expiresAt, createdAtIso: bid.createdAt }
            )
            if (!banner) return null
            return (
              <div
                className={`mt-0 rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
              >
                {banner.label}
              </div>
            )
          })()}
        </div>
      )}
    </Card>
  )
}
