import type { ReferralPaymentsPaginationInput } from "./adminReferralPayments.input"

export type GetReferralPaymentsArgs = {
  input: ReferralPaymentsPaginationInput
}

export type ReferralPaymentListItem = {
  id: string
  referrerId: string
  amount: string
  status: string
  paymentMethod: string
  accountNumber: string | null
  accountName: string | null
  qrCodeUrl: string | null
  transactionId: string | null
  failureReason: string | null
  requestedAt: Date
  processedAt: Date | null
  completedAt: Date | null
  createdAt: Date
  referrerName: string | null
  referrerPhone: string | null
  referrerCountryCode: string | null
  earningsCount: number
}

export type PaginatedReferralPayments = {
  referralPayments: ReferralPaymentListItem[]
  pagination: {
    totalPages: number
    hasMore: boolean
    currentPage: number
    limit: number
  }
  totalCount: number
}
