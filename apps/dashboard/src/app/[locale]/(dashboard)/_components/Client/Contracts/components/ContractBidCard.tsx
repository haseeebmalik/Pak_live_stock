"use client"

import { Card, CardContent } from "@package/ui/card"

import type { ContractBid as MockContractBid } from "@/lib/mock/contracts"

type ContractBid = MockContractBid

type ContractBidCardProps = {
  bid: ContractBid
  isSelected: boolean
  onSelect: (bid: ContractBid) => void
}

export function ContractBidCard({
  bid,
  isSelected,
  onSelect,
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
            <p className="mt-1 text-xs text-muted-foreground">
              Attempt #{bid.bidAttemptNumber}/3
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {Number.isFinite(bid.pricePerUnit) && (
            <div className="grid grid-cols-1 gap-2 rounded bg-gray-50 p-2">
              <div className="text-center">
                <p className="text-xs text-muted-foreground">
                  Seller&apos;s Price
                </p>
                <p className="text-sm font-bold text-blue-600">
                  PKR {bid.pricePerUnit}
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
            <div className="flex justify-between">
              <span>Expires:</span>
              <span className="font-medium text-orange-600">
                {bid.expiresAt}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
