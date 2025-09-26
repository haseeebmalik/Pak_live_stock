"use client"

import { Card, CardContent } from "@package/ui/card"

import type { Bid as MockBid } from "@/lib/mock/orders"

type Bid = MockBid

type BidCardProps = {
  bid: Bid
  isSelected: boolean
  onSelect: (bid: Bid) => void
}

function BidExpiryBanner({ bid }: { bid: Bid }) {
  const isExpired = (() => {
    const iso = bid.expiresAt as string | undefined
    if (!iso) return false
    const exp = new Date(iso).getTime()
    return Date.now() >= exp
  })()

  const bannerClass = isExpired
    ? "border-red-200 bg-red-50 text-red-700"
    : "border-orange-200 bg-orange-50 text-orange-700"
  const label = isExpired
    ? "Expired: Bid was not accepted by"
    : "Urgent: Bid will expire if not accepted by"

  return (
    <div className="px-4 pb-3 text-xs">
      <div className={`rounded-md border px-3 py-2 ${bannerClass}`}>
        {label} {bid.expiresAt}.
      </div>
    </div>
  )
}

export function BidCard({ bid, isSelected, onSelect }: BidCardProps) {
  return (
    <Card
      className={`cursor-pointer transition-colors ${
        isSelected ? "border-primary" : ""
      }`}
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
          {/* Seller Price */}
          {typeof bid.pricePerUnit === "number" &&
            Number.isFinite(bid.pricePerUnit) && (
              <div className="rounded bg-gray-50 p-2 text-center">
                <p className="text-xs text-muted-foreground">
                  Seller&apos;s Price
                </p>
                <p className="text-sm font-bold text-blue-600">
                  PKR {bid.pricePerUnit}
                </p>
              </div>
            )}

          {/* Other Details */}
          <div className="space-y-1 border-t pt-2 text-sm text-muted-foreground">
            {typeof bid.totalAmount === "number" &&
              Number.isFinite(bid.totalAmount) && (
                <div className="flex justify-between">
                  <span>Total Amount:</span>
                  <span className="font-medium text-gray-900">
                    PKR {bid.totalAmount.toLocaleString()}
                  </span>
                </div>
              )}
            {/* removed inline expires display to avoid duplication */}
          </div>
        </div>
      </CardContent>
      {bid.status === "BID_PENDING" && <BidExpiryBanner bid={bid} />}
    </Card>
  )
}
