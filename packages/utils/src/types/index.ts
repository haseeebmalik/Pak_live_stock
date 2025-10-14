export enum PaymentProviderType {
  LemonSqueezy,
  Stripe,
}

export type SellerContract = {
  id: string
  productType: string
  subtype: string
  quantity: string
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
    | "PENDING_BID"
    | "BID_SENT"
    | "BUYER_COUNTER"
    | "BID_ACCEPTED"
    | "BID_REJECTED"
    | "ACTIVE"
    | "PAUSED"
    | "COMPLETED"
    | "CANCELLED"
  bidsCount: number
  ordersGenerated: number
  nextDelivery: string
  createdAt: string
  expiresAt?: string
  expiresAtIso?: string
  confirmedAtIso?: string
  activatedAtIso?: string
}
