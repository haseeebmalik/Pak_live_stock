"use client"

import { useState } from "react"

import { Card, CardHeader, CardTitle } from "@package/ui/card"

import { GovernmentPortals } from "@/app/[locale]/(dashboard)/_components/Client/components/GovernmentPortals"
import { getSellerContractById } from "@/lib/mock/seller/contracts"
import {
  formatPeriodDmy,
  formatTimeSlot,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

import { ContractCounterResponse } from "./ContractCounterResponse"
import { ContractOfferSentDetails } from "./ContractOfferSentDetails"
import { ContractSimpleOfferForm } from "./ContractSimpleOfferForm"

export function SellerContractNegotiationPanel({
  contractId,
}: {
  contractId: string
}) {
  const contract = getSellerContractById(contractId)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Allow local override of state after submitting a offer in mock flow
  const [overrideState, setOverrideState] = useState<
    "NO_OFFER" | "OFFER_SENT" | "BUYER_COUNTER" | undefined
  >(undefined)
  const [submittedOffer, setSubmittedOffer] = useState<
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

  const derivedState: "NO_OFFER" | "OFFER_SENT" | "BUYER_COUNTER" =
    (function () {
      switch (contract.status) {
        case "PENDING_OFFER":
          return "NO_OFFER"
        case "BUYER_COUNTER":
          return "BUYER_COUNTER"
        case "OFFER_SENT":
        default:
          return "OFFER_SENT"
      }
    })()
  const state: "NO_OFFER" | "OFFER_SENT" | "BUYER_COUNTER" =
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
  const formattedPeriodDmy = formatPeriodDmy(contract.period)

  // Build a synthetic offer from contract mock data so negotiation UI has data
  const offer = (function () {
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

    if (submittedOffer) {
      return {
        pricePerUnit: submittedOffer.pricePerUnit,
        totalAmount,
        offersTransport: submittedOffer.offersTransport,
        createdAt: submittedOffer.createdAt || new Date().toISOString(),
        expiresAt:
          submittedOffer.expiresAt ||
          contract.expiresAtIso ||
          contract.expiresAt,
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

  const handleCreateOffer = async (data: {
    pricePerUnit: number
    offersTransport: boolean
  }) => {
    setIsSubmitting(true)
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1200))
    setSubmittedOffer({
      pricePerUnit: data.pricePerUnit,
      offersTransport: data.offersTransport,
      createdAt: new Date().toISOString(),
      expiresAt: contract.expiresAtIso || contract.expiresAt,
    })
    setOverrideState("OFFER_SENT")
    setIsSubmitting(false)
  }

  return (
    <div className="space-y-6">
      <GovernmentPortals closable />

      {(() => {
        if (state === "NO_OFFER") {
          return (
            <ContractSimpleOfferForm
              isSubmitting={isSubmitting}
              unitLabel={unitLabel}
              contract={{
                id: contract.id,
                productType: contract.productType,
                subtype: contract.subtype,
                quantityText: contract.quantity,
                buyerName: contract.buyerName,
                deliveryLocation: contract.buyerLocation,
                timeSlotText: ampmTimeSlot,
                periodText: formattedPeriodDmy,
                transportNeeded: !contract.hasOwnVehicle,
              }}
              onSubmit={handleCreateOffer}
            />
          )
        }

        if (state === "BUYER_COUNTER") {
          return (
            <ContractCounterResponse
              isSubmitting={isSubmitting}
              contract={{
                id: contract.id,
                productType: contract.productType,
                quantityText: contract.quantity,
                unitLabel,
                buyerName: contract.buyerName,
                timeSlotText: ampmTimeSlot,
                periodText: formattedPeriodDmy,
                transportNeeded: !contract.hasOwnVehicle,
              }}
              offer={{
                pricePerUnit: offer.pricePerUnit,
                counterPricePerUnit:
                  offer.counterPricePerUnit || offer.pricePerUnit,
                offersTransport: offer.offersTransport,
                counterTransportOffer: offer.counterTransportOffer,
                expiresAt: offer.expiresAt,
              }}
              onResponse={handleRespondToCounter}
            />
          )
        }

        return (
          <ContractOfferSentDetails
            isWithdrawing={isSubmitting}
            contract={{
              id: contract.id,
              productType: contract.productType,
              subtype: contract.subtype,
              quantityText: contract.quantity,
              unitLabel,
              buyerName: contract.buyerName,
              timeSlotText: ampmTimeSlot,
              periodText: formattedPeriodDmy,
              transportNeeded: !contract.hasOwnVehicle,
            }}
            offer={{
              pricePerUnit: offer.pricePerUnit,
              totalAmount: offer.totalAmount,
              offersTransport: offer.offersTransport,
              createdAt: offer.createdAt,
              expiresAt: offer.expiresAt,
            }}
            onWithdraw={handleWithdraw}
          />
        )
      })()}
    </div>
  )
}

// Removed extra header, grid layout, and unused SellerOffersList to match order negotiation UI
