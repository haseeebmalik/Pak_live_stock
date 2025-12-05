"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { CheckCircle, Clock, DollarSign, Truck, X } from "lucide-react"

import {
  formatCurrency,
  formatDateTimeConsistent,
  getSellerOfferExpirationBanner,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

import { ContractDetailsCard } from "./ContractDetailsCard"

type ContractContext = {
  id: string
  productType: string
  subtype?: string
  quantityText: string
  unitLabel: string
  periodText?: string
  timeSlotText?: string
  buyerName?: string
  transportNeeded?: boolean
}

type ContractOfferSentDetailsProps = {
  contract: ContractContext
  offer: {
    pricePerUnit: number
    totalAmount?: number
    offersTransport: boolean
    createdAt?: string
    expiresAt?: string
  }
  onWithdraw?: () => void
  isWithdrawing?: boolean
}

export function ContractOfferSentDetails({
  contract,
  offer,
  onWithdraw,
  isWithdrawing = false,
}: ContractOfferSentDetailsProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <ContractDetailsCard
        contract={{
          id: contract.id,
          productType: contract.productType,
          subtype: contract.subtype,
          quantityText: contract.quantityText,
          periodText: contract.periodText,
          timeSlotText: contract.timeSlotText,
          buyerName: contract.buyerName,
          transportNeeded: contract.transportNeeded,
        }}
      />

      {/* Your Offer Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="size-5" />
            Your Offer
            <Badge className="bg-blue-100 text-blue-800">Sent</Badge>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Waiting for buyer response
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
            <Label className="text-xs uppercase tracking-wide text-blue-700">
              Your Offer
            </Label>
            <div className="mt-2 grid grid-cols-2 gap-4">
              <div>
                <p className="text-2xl font-bold text-blue-900">
                  {formatCurrency(offer.pricePerUnit)}
                </p>
                <p className="text-xs text-blue-600">
                  per {contract.unitLabel}
                </p>
              </div>
              {(() => {
                const qMatch = (contract.quantityText || "").match(/[\d,.]+/)
                const qty = qMatch
                  ? parseFloat(qMatch[0].replace(/,/g, ""))
                  : undefined
                const perOrder =
                  typeof qty === "number" && Number.isFinite(qty)
                    ? offer.pricePerUnit * qty
                    : undefined
                return (
                  <div className="text-right">
                    <p className="text-lg font-semibold text-blue-700">
                      {typeof perOrder === "number"
                        ? formatCurrency(perOrder)
                        : "-"}
                    </p>
                    <p className="text-xs text-blue-600">
                      Order Value (per order)
                    </p>
                  </div>
                )
              })()}
            </div>
          </div>

          {/* Offer Details */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">Transport Service:</span>
              </div>
              <div className="flex items-center gap-2">
                {offer.offersTransport && (
                  <CheckCircle className="size-4 text-green-600" />
                )}
                <span
                  className={`text-sm font-medium ${offer.offersTransport ? "text-green-600" : "text-gray-600"}`}
                >
                  {offer.offersTransport ? "Included" : "Not Included"}
                </span>
              </div>
            </div>

            {offer.createdAt && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="size-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Offer Created:</span>
                </div>
                <span className="text-sm font-medium">
                  {formatDateTimeConsistent(offer.createdAt)}
                </span>
              </div>
            )}
          </div>

          {/* Offer Expiration Notification */}
          {(() => {
            const banner = getSellerOfferExpirationBanner(offer.expiresAt)
            if (!banner) return null

            return (
              <div className={`rounded-lg border p-4 ${banner.bannerClass}`}>
                <div className="text-sm font-medium">{banner.label}</div>
                {!banner.isExpired && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    This order will be removed from your list if the offer
                    expires, is rejected, or becomes unavailable.
                  </div>
                )}
              </div>
            )
          })()}

          {/* Status Message */}
          <div className="rounded-lg bg-gray-50 p-4 text-center">
            <p className="text-sm font-medium text-gray-700">
              🕐 Waiting for buyer response
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              You&apos;ll be notified when the buyer accepts or counters your
              offer
            </p>
          </div>

          {onWithdraw && (
            <div className="border-t pt-4">
              <Button
                className="w-full border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50"
                disabled={isWithdrawing}
                variant="outline"
                onClick={onWithdraw}
              >
                <X className="mr-2 size-4" />
                {isWithdrawing ? "Withdrawing..." : "Withdraw Offer"}
              </Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                You can withdraw your offer at any time before the offer is
                accepted
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
