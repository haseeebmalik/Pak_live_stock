import type { ReferralEarningsPaginationInput } from "./adminReferralEarnings.input"

export type GetReferralEarningsArgs = {
  input: ReferralEarningsPaginationInput
}

export type ReferralEarningListItem = {
  id: string
  referrerId: string
  referralId: string
  orderId: string
  referralType: string
  amount: string
  status: string
  earnedAt: Date
  processedAt: Date | null
  createdAt: Date
  withdrawalId: string | null
  referrerName: string | null
  referrerPhone: string | null
  referrerCountryCode: string | null
  orderProductType: string
  orderQuantity: string
  orderTotalAmount: string | null
}

export type PaginatedReferralEarnings = {
  referralEarnings: ReferralEarningListItem[]
  pagination: {
    totalPages: number
    hasMore: boolean
    currentPage: number
    limit: number
  }
  totalCount: number
}
