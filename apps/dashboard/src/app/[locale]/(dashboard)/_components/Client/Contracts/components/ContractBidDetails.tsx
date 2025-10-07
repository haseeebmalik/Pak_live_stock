"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Separator } from "@package/ui/separator"
import { CheckCircle, XCircle } from "lucide-react"

import type { ContractBid as MockContractBid } from "@/lib/mock/contracts"
import type { $Enums } from "@package/db"

import {
  getContractBidBadgeClass,
  getContractBidExpirationBanner,
  getContractBidStatusText,
} from "@/lib/buyerStatusAndDateUtils"

// Fuel negotiation removed from schema – UI simplified

type ContractBid = MockContractBid

type ContractContext = {
  id: string
  productType: $Enums.FarmType
  quantityText: string
}

type ContractBidDetailsProps = {
  bid: ContractBid
  contractContext: ContractContext
  isSubmitting: boolean
  onBidAction: (action: "ACCEPT" | "REJECT") => void
}

export function ContractBidDetails({
  bid,
  contractContext,
  isSubmitting,
  onBidAction,
}: ContractBidDetailsProps) {
  const getTransportDisplay = (offersTransport: boolean) => {
    return offersTransport
      ? "Seller Provides Transport"
      : "Buyer Arranges Transport"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{bid.farmName}</span>
          <Badge className={getContractBidBadgeClass(bid.status)}>
            {getContractBidStatusText(bid.status)}
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="rounded-lg bg-gray-50 p-4">
          <div className="text-center">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              Seller&apos;s Offer
            </Label>
            {typeof bid.pricePerUnit === "number" &&
            Number.isFinite(bid.pricePerUnit) ? (
              <div className="mt-1">
                <p className="text-2xl font-bold text-blue-600">
                  PKR {bid.pricePerUnit}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(() => {
                    switch (contractContext.productType) {
                      case "CHICKEN":
                        return "/kg"
                      case "EGG":
                        return "/dozen"
                      case "MILK":
                        return "/liter"
                      default:
                        return ""
                    }
                  })()}
                </p>
              </div>
            ) : (
              <div className="mt-1 text-xs text-muted-foreground">
                Not specified
              </div>
            )}
          </div>
        </div>

        {(() => {
          const qtyMatch = (contractContext.quantityText || "").match(
            /([\d,.]+)/
          )
          const quantity = qtyMatch
            ? parseFloat(qtyMatch[1].replace(/,/g, ""))
            : undefined
          const orderValue =
            typeof quantity === "number" &&
            Number.isFinite(quantity) &&
            typeof bid.pricePerUnit === "number"
              ? Math.round(quantity * bid.pricePerUnit)
              : undefined
          return (
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-900">
                    Order Value (per order):
                  </span>
                  <span className="text-lg font-bold text-blue-900">
                    {typeof orderValue === "number"
                      ? `PKR ${orderValue.toLocaleString()}`
                      : "-"}
                  </span>
                </div>
              </div>
              {typeof bid.totalContractValue === "number" &&
                Number.isFinite(bid.totalContractValue) && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-indigo-900">
                        Total Contract Value:
                      </span>
                      <span className="text-lg font-bold text-indigo-900">
                        PKR {bid.totalContractValue.toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
            </div>
          )
        })()}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3" />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <Label className="text-sm text-muted-foreground">Transport</Label>
            <p className="font-medium">
              {getTransportDisplay(bid.offersTransport)}
            </p>
          </div>

          <div>
            <Label className="text-sm text-muted-foreground">Farm Rating</Label>
            <p className="font-medium">⭐ {bid.farmRating}/5</p>
          </div>
        </div>

        <Separator />

        {bid.status === "CONTRACT_BID_PENDING" && (
          <div className="flex gap-2">
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700"
              disabled={isSubmitting}
              onClick={() => onBidAction("ACCEPT")}
            >
              <CheckCircle className="mr-2 size-4" />
              Accept Bid
            </Button>
            <Button
              className="flex-1"
              disabled={isSubmitting}
              variant="destructive"
              onClick={() => onBidAction("REJECT")}
            >
              <XCircle className="mr-2 size-4" />
              Reject Bid
            </Button>
          </div>
        )}

        {/* Expiration banner moved below buttons */}
        {bid.status === "CONTRACT_BID_PENDING" &&
          (() => {
            const banner = getContractBidExpirationBanner(
              bid.status,
              bid.expiresAt,
              { expiresAtIso: bid.expiresAt, createdAtIso: bid.createdAt }
            )
            if (!banner) return null
            return (
              <div
                className={`mt-2 rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
              >
                {banner.label}
              </div>
            )
          })()}
      </CardContent>
    </Card>
  )
}
