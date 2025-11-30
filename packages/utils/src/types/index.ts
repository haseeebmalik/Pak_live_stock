export enum PaymentProviderType {
  LemonSqueezy,
  Stripe,
}

export type SellerContract = {
  id: string
  productType: string
  subtype: string
  quantity: string
  // Egg attributes (when productType is EGG)
  eggSize?: string
  eggCategory?: "TABLE_EGGS" | "HATCHING_EGGS"
  eggSubtype?: string
  buyerName: string
  buyerPhone?: string
  buyerLocation: string
  deliveryFrequency: string
  period: string
  periodStartIso?: string
  periodEndIso?: string
  pricePerUnit: string
  totalOrderValue?: string
  totalContractValue: string
  timeSlot: { startTime: string; endTime: string; timezone?: string }
  hasOwnVehicle: boolean
  status:
    | "PENDING_OFFER"
    | "OFFER_SENT"
    | "BUYER_COUNTER"
    | "OFFER_ACCEPTED"
    | "OFFER_REJECTED"
    | "ACTIVE"
    | "PAUSED"
    | "COMPLETED"
    | "CANCELLED"
  offersCount: number
  ordersGenerated: number
  nextDelivery: string
  createdAt: string
  expiresAt?: string
  expiresAtIso?: string
  confirmedAtIso?: string
  activatedAtIso?: string
  // Weight range for chicken products (matches schema field)
  weightRangeInKgPerUnit?: string
}
