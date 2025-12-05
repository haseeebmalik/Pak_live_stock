"use client"

import type { $Enums } from "@package/db"
import type { ChickenWeightRange } from "@package/utils"

import { DeliveryDetailsCard } from "./DeliveryDetailsCard"
import { ProductDetailsCard } from "./ProductDetailsCard"

type DeliveryTimeSlot = {
  startTime: string
  endTime: string
  timezone: string
}

type OrderInformationFields = {
  eggCategory?: $Enums.EggCategory | null
  eggSize?: $Enums.EggSize | null
  expiresAt?: string | null
  pricePerUnit?: number | null
  buyerServiceFee?: number | null
  productType: $Enums.FarmType
  quantity: string
  status: $Enums.OrderStatus
  productSubType: string | null
  totalAmount: string
  weightRangeInKgPerUnit?: string | ChickenWeightRange | null
  buyerInfo: { name: string; phone?: string | null }
  deliveryDate: string
  deliveryDistrict: string
  deliveryProvince: string
  deliveryTehsil: string
  deliveryTimeSlot: DeliveryTimeSlot | string
  hasOwnVehicle: boolean
  deliveryLocation: string | Record<string, unknown>
}

type OrderInformationSectionProps = {
  orderDetails: OrderInformationFields
  parseDeliveryLocation: (deliveryLocation: string | unknown) => {
    coordinates: { lat: number; lng: number }
    googleMapsUrl: string
    fullAddress: string
  }
}

function normalizeStringDeliveryTimeSlot(slotText: string): DeliveryTimeSlot {
  const [startRaw, endRaw] = slotText.split("-").map((part) => part.trim())
  const fallback = slotText.trim()
  return {
    startTime: startRaw || fallback,
    endTime: endRaw || startRaw || fallback,
    timezone: "PKT",
  }
}

export function OrderInformationSection({
  orderDetails,
  parseDeliveryLocation,
}: OrderInformationSectionProps) {
  const normalizedWeightRange = orderDetails.weightRangeInKgPerUnit as
    | ChickenWeightRange
    | undefined
  const normalizedEggCategory = orderDetails.eggCategory ?? undefined
  const normalizedEggSize = orderDetails.eggSize ?? undefined
  const normalizedExpiresAt = orderDetails.expiresAt ?? undefined
  const normalizedPricePerUnit = orderDetails.pricePerUnit ?? undefined
  const normalizedBuyerServiceFee = orderDetails.buyerServiceFee ?? undefined
  const normalizedBuyerPhone = orderDetails.buyerInfo.phone ?? undefined
  const normalizedDeliveryTimeSlot =
    typeof orderDetails.deliveryTimeSlot === "string"
      ? normalizeStringDeliveryTimeSlot(orderDetails.deliveryTimeSlot)
      : orderDetails.deliveryTimeSlot

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
        <ProductDetailsCard
          buyerServiceFee={normalizedBuyerServiceFee}
          eggCategory={normalizedEggCategory}
          eggSize={normalizedEggSize}
          expiresAt={normalizedExpiresAt}
          pricePerUnit={normalizedPricePerUnit}
          productType={orderDetails.productType}
          quantity={orderDetails.quantity}
          status={orderDetails.status}
          subtype={orderDetails.productSubType || ""}
          totalAmount={orderDetails.totalAmount}
          weightRangeInKgPerUnit={normalizedWeightRange}
        />
        <DeliveryDetailsCard
          buyerName={orderDetails.buyerInfo.name}
          buyerPhone={normalizedBuyerPhone}
          deliveryDate={orderDetails.deliveryDate}
          deliveryDistrict={orderDetails.deliveryDistrict}
          deliveryProvince={orderDetails.deliveryProvince}
          deliveryTehsil={orderDetails.deliveryTehsil}
          deliveryTimeSlot={normalizedDeliveryTimeSlot}
          hasOwnVehicle={orderDetails.hasOwnVehicle}
          orderStatus={orderDetails.status}
          deliveryLocation={parseDeliveryLocation(
            orderDetails.deliveryLocation
          )}
        />
      </div>
    </div>
  )
}
