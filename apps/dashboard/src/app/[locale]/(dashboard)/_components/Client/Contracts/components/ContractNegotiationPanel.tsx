"use client"

import { useMemo, useState } from "react"

import { $Enums } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"

import type { ContractOffer as MockContractOffer } from "@/lib/mock/contracts"

import {
  formatPeriodRangeString,
  formatTimeSlotString,
  getContractBadgeClass,
  getContractStatusText,
  getEffectiveContractStatus,
  isContractOfferExpired,
} from "@/lib/buyerStatusAndDateUtils"
import { getContractById, getOffersForContract } from "@/lib/mock/contracts"

import { ContractCounterOfferPanel } from "./ContractCounterOfferPanel"
import { ContractOfferCard } from "./ContractOfferCard"
import { ContractOfferDetails } from "./ContractOfferDetails"

// Fuel/date negotiation removed from schema – UI simplified

type ContractOffer = MockContractOffer

type ContractContext = {
  id: string
  productType: $Enums.FarmType
  quantityText: string
  deliveryLocation?: string
  deliveryFrequency?: $Enums.DeliveryFrequency
  timeSlotText?: string
  periodText?: string
  hasOwnVehicle?: boolean
  minimumNoticeDays?: number
}

export function ContractNegotiationPanel({
  contractId,
}: {
  contractId: string
}) {
  // Load contract and offers from centralized mocks
  const contract = getContractById(contractId)
  const offers = useMemo(() => getOffersForContract(contractId), [contractId])
  const { effectiveStatus, activeOffers } = useMemo(() => {
    const status = contract?.status ?? $Enums.ContractStatus.CONTRACT_PENDING
    const expiresAtIso = contract?.expiresAt
    const endDateIso = contract?.endDate
    const extensionEndDateIso = (
      contract as { extensionEndDate?: string } | null | undefined
    )?.extensionEndDate
    const eff = getEffectiveContractStatus(status, expiresAtIso, {
      currentEndDateIso: endDateIso,
      extensionEndDateIso,
    })

    if (eff !== $Enums.ContractStatus.CONTRACT_PENDING) {
      return { effectiveStatus: eff, activeOffers: [] as ContractOffer[] }
    }

    const filtered = offers.filter((b) => {
      const isPending =
        b.status === $Enums.ContractOfferStatus.CONTRACT_OFFER_PENDING
      const notExpired = !isContractOfferExpired(b.expiresAt, b.createdAt)
      return isPending && notExpired
    })
    return { effectiveStatus: eff, activeOffers: filtered }
  }, [offers, contract])
  const [selectedOffer, setSelectedOffer] = useState<ContractOffer | null>(
    activeOffers[0] ?? null
  )
  const [counterPrice, setCounterPrice] = useState<number[]>([176])
  const [counterTransport, setCounterTransport] = useState<boolean>(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!contract) return null

  const handleSubmitCounterOffer = async () => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    if (selectedOffer) {
      setCounterPrice([selectedOffer.pricePerUnit])
    }
    setIsSubmitting(false)
  }

  const handleOfferAction = async () => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSubmitting(false)
  }

  return (
    <div className="space-y-6">
      <NegotiationHeaderCard
        effectiveStatus={effectiveStatus}
        contractContext={{
          id: contract.id,
          productType: contract.productType,
          quantityText: String(contract.quantity),
          deliveryLocation: contract.address,
          deliveryFrequency: contract.deliveryFrequency,
          timeSlotText: contract.timeSlot,
          periodText: contract.period,
          hasOwnVehicle: contract.hasOwnVehicle,
          minimumNoticeDays: 1,
        }}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <OffersList
          offers={activeOffers}
          productType={contract.productType}
          quantityText={String(contract.quantity)}
          selectedOfferId={selectedOffer?.id ?? null}
          onSelect={setSelectedOffer}
        />

        <div className="space-y-6 lg:col-span-2">
          {selectedOffer ? (
            <ContractOfferDetails
              isSubmitting={isSubmitting}
              offer={selectedOffer}
              contractContext={{
                id: contract.id,
                productType: contract.productType,
                quantityText: String(contract.quantity),
              }}
              onOfferAction={handleOfferAction}
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>No active offers</CardTitle>
              </CardHeader>
            </Card>
          )}

          {selectedOffer &&
            selectedOffer.status ===
              $Enums.ContractOfferStatus.CONTRACT_OFFER_PENDING && (
              <ContractCounterOfferPanel
                counterPrice={counterPrice}
                counterTransport={counterTransport}
                isSubmitting={isSubmitting}
                offer={selectedOffer}
                unitLabel={(function () {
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
                })()}
                onPriceChange={setCounterPrice}
                onSubmit={handleSubmitCounterOffer}
                onTransportChange={setCounterTransport}
              />
            )}
        </div>
      </div>
    </div>
  )
}

type NegotiationHeaderCardProps = {
  contractContext: ContractContext
  effectiveStatus: $Enums.ContractStatus
}

function NegotiationHeaderCard({
  contractContext,
  effectiveStatus,
}: NegotiationHeaderCardProps) {
  // Format time slot using centralized utility
  const formattedTimeSlot = useMemo(
    () => formatTimeSlotString(contractContext.timeSlotText),
    [contractContext.timeSlotText]
  )

  return (
    <Card className="border-blue-200 bg-blue-50/30">
      <CardHeader>
        <CardTitle className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>Negotiating for Contract: {contractContext.id}</span>
          <div className="flex flex-row items-start gap-2 sm:flex-col sm:items-end sm:gap-2">
            <Badge
              className={`rounded-full border-2 px-3 py-1 text-xs font-medium sm:px-4 sm:py-2 sm:text-sm ${getContractBadgeClass(effectiveStatus)}`}
              variant="outline"
            >
              {getContractStatusText(effectiveStatus)}
            </Badge>
            <div className="rounded-full border border-indigo-500/30 bg-gradient-to-r from-indigo-500 to-blue-600 px-3 py-1 text-white shadow-md sm:px-4 sm:py-2">
              <div className="flex items-baseline justify-center gap-1 leading-none">
                <span className="text-sm font-bold sm:text-base">
                  {contractContext.quantityText}
                </span>
                <span className="text-[10px] uppercase tracking-wide opacity-95 sm:text-xs">
                  {contractContext.productType}
                </span>
                <span className="text-[10px] uppercase tracking-wide opacity-75 sm:text-xs">
                  /order
                </span>
              </div>
            </div>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Frequency</span>
            <span className="font-semibold">
              {contractContext.deliveryFrequency}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Time Slot</span>
            <span className="font-semibold">{formattedTimeSlot}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Period</span>
            <span className="font-semibold">
              {formatPeriodRangeString(contractContext.periodText)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Transport</span>
            <span className="font-semibold">
              {contractContext.hasOwnVehicle
                ? "Buyer provides transport"
                : "Seller provides transport"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

type OffersListProps = {
  offers: ContractOffer[]
  selectedOfferId: string | null
  onSelect: (offer: ContractOffer) => void
  productType: $Enums.FarmType
  quantityText: string
}

function OffersList({
  offers,
  selectedOfferId,
  onSelect,
  productType,
  quantityText,
}: OffersListProps) {
  const getUnitForProductType = (productType: $Enums.FarmType): string => {
    switch (productType) {
      case "CHICKEN":
        return "kg"
      case "EGG":
        return "dozen"
      case "MILK":
        return "liter"
      default:
        return "unit"
    }
  }
  const unitLabel = getUnitForProductType(productType)
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">
        Contract Offers Awaiting Response
      </h3>
      {offers.map((offer) => (
        <ContractOfferCard
          key={offer.id}
          isSelected={selectedOfferId === offer.id}
          offer={offer}
          quantityText={quantityText}
          unitLabel={unitLabel}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
