"use client"

import { useState } from "react"

import { Card, CardHeader, CardTitle } from "@package/ui/card"

import { GovernmentPortals } from "@/app/[locale]/(dashboard)/_components/Client/components/GovernmentPortals"
import { getSellerContractById } from "@/lib/mock/seller/contracts"
import { formatTimeSlot } from "@/lib/sellerStatusAndDateUtils/dateUtils"

import { ContractBidSentDetails } from "./ContractBidSentDetails"
import { ContractCounterResponse } from "./ContractCounterResponse"
import { ContractSimpleBidForm } from "./ContractSimpleBidForm"

export function SellerContractNegotiationPanel({
  contractId,
}: {
  contractId: string
}) {
  const contract = getSellerContractById(contractId)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Allow local override of state after submitting a bid in mock flow
  const [overrideState, setOverrideState] = useState<
    "NO_BID" | "BID_SENT" | "BUYER_COUNTER" | undefined
  >(undefined)
  const [submittedBid, setSubmittedBid] = useState<
    | {
        pricePerUnit: number
        offersTransport: boolean
        createdAt?: string
        expiresAt?: string
      }
    | undefined
  >(undefined)

  if (!contract) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Contract Not Found</CardTitle>
        </CardHeader>
      </Card>
    )
  }

  const derivedState: "NO_BID" | "BID_SENT" | "BUYER_COUNTER" = (function () {
    switch (contract.status) {
      case "PENDING_BID":
        return "NO_BID"
      case "BUYER_COUNTER":
        return "BUYER_COUNTER"
      case "BID_SENT":
      default:
        return "BID_SENT"
    }
  })()
  const state: "NO_BID" | "BID_SENT" | "BUYER_COUNTER" =
    overrideState ?? derivedState

  const unitLabel: string = (function () {
    switch (contract.productType) {
      case "CHICKEN":
        return "kg"
      case "EGG":
        return "dozen"
      case "MILK":
        return "liter"
      default:
        return "unit"
    }
  })()

  const ampmTimeSlot = formatTimeSlot(contract.timeSlot)

  // Build a synthetic bid from contract mock data so negotiation UI has data
  const bid = (function () {
    // Parse numeric price from strings like "PKR 20/egg" or "PKR 540/kg"
    const pricePerUnit = (() => {
      const match = (contract.pricePerUnit || "").replace(/[^0-9]/g, "")
      const num = parseInt(match, 10)
      return Number.isFinite(num) ? num : 0
    })()

    // Optionally derive a total amount from quantity if we can parse a number
    const quantityMatch = (contract.quantity || "").match(/\d+[\d,]*/)
    const quantityNum = quantityMatch
      ? parseInt(quantityMatch[0].replace(/,/g, ""), 10)
      : undefined
    const totalAmount =
      quantityNum && pricePerUnit ? quantityNum * pricePerUnit : undefined

    const hasCounterOffer = contract.status === "BUYER_COUNTER"
    const counterPricePerUnit = hasCounterOffer
      ? Math.max(1, Math.round(pricePerUnit * 0.95))
      : undefined

    if (submittedBid) {
      return {
        pricePerUnit: submittedBid.pricePerUnit,
        totalAmount,
        offersTransport: submittedBid.offersTransport,
        createdAt: submittedBid.createdAt || new Date().toISOString(),
        expiresAt:
          submittedBid.expiresAt || contract.expiresAtIso || contract.expiresAt,
        counterPricePerUnit,
        counterTransportOffer: hasCounterOffer ? false : undefined,
      }
    }

    return {
      pricePerUnit,
      totalAmount,
      offersTransport: false,
      createdAt: contract.createdAt,
      expiresAt: contract.expiresAtIso || contract.expiresAt,
      counterPricePerUnit,
      counterTransportOffer: hasCounterOffer ? false : undefined,
    }
  })()

  const handleWithdraw = async () => {
    setIsSubmitting(true)
    await new Promise((r) => setTimeout(r, 1500))
    setIsSubmitting(false)
  }

  const handleRespondToCounter = async () => {
    setIsSubmitting(true)
    await new Promise((r) => setTimeout(r, 1500))
    setIsSubmitting(false)
  }

  const handleCreateBid = async (data: {
    pricePerUnit: number
    offersTransport: boolean
  }) => {
    setIsSubmitting(true)
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1200))
    setSubmittedBid({
      pricePerUnit: data.pricePerUnit,
      offersTransport: data.offersTransport,
      createdAt: new Date().toISOString(),
      expiresAt: contract.expiresAtIso || contract.expiresAt,
    })
    setOverrideState("BID_SENT")
    setIsSubmitting(false)
  }

  return (
    <div className="space-y-6">
      <GovernmentPortals />

      {/* Contract schedule (from/to) shown in addition to Order negotiate UI */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Schedule: {contract.period}
          </CardTitle>
        </CardHeader>
      </Card>

      {(() => {
        if (state === "NO_BID") {
          return (
            <ContractSimpleBidForm
              isSubmitting={isSubmitting}
              unitLabel={unitLabel}
              contract={{
                id: contract.id,
                productType: contract.productType,
                subtype: contract.subtype,
                quantityText: contract.quantity,
                buyerName: contract.buyerName,
                deliveryAddress: contract.buyerLocation,
                timeSlotText: ampmTimeSlot,
                periodText: contract.period,
                transportNeeded: !contract.hasOwnVehicle,
              }}
              onSubmit={handleCreateBid}
            />
          )
        }

        if (state === "BUYER_COUNTER") {
          return (
            <ContractCounterResponse
              isSubmitting={isSubmitting}
              bid={{
                pricePerUnit: bid.pricePerUnit,
                counterPricePerUnit:
                  bid.counterPricePerUnit || bid.pricePerUnit,
                offersTransport: bid.offersTransport,
                counterTransportOffer: bid.counterTransportOffer,
                expiresAt: bid.expiresAt,
              }}
              contract={{
                id: contract.id,
                productType: contract.productType,
                quantityText: contract.quantity,
                unitLabel,
                buyerName: contract.buyerName,
                timeSlotText: ampmTimeSlot,
                periodText: contract.period,
                transportNeeded: !contract.hasOwnVehicle,
              }}
              onResponse={handleRespondToCounter}
            />
          )
        }

        return (
          <ContractBidSentDetails
            isWithdrawing={isSubmitting}
            bid={{
              pricePerUnit: bid.pricePerUnit,
              totalAmount: bid.totalAmount,
              offersTransport: bid.offersTransport,
              createdAt: bid.createdAt,
              expiresAt: bid.expiresAt,
            }}
            contract={{
              id: contract.id,
              productType: contract.productType,
              subtype: contract.subtype,
              quantityText: contract.quantity,
              unitLabel,
              buyerName: contract.buyerName,
              timeSlotText: ampmTimeSlot,
              periodText: contract.period,
              transportNeeded: !contract.hasOwnVehicle,
            }}
            onWithdraw={handleWithdraw}
          />
        )
      })()}
    </div>
  )
}

// Removed extra header, grid layout, and unused SellerBidsList to match order negotiation UI
