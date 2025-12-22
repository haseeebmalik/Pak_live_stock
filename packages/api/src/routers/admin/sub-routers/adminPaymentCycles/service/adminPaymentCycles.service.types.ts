import type { PaymentCyclesPaginationInput } from "./adminPaymentCycles.input"

export type GetPaymentCyclesArgs = {
  input: PaymentCyclesPaginationInput
}

export type PaymentCycleListItem = {
  id: string
  sellerId: string
  payableAmount: string
  status: string
  dueDate: Date
  createdAt: Date
  isNotified: boolean
  notifiedDate: Date | null
  sellerName: string | null
  sellerPhone: string | null
  sellerCountryCode: string | null
  // Computed / derived fields for admin view
  isOverdue: boolean
  overdueDays: number
  lateFee: number
}

export type PaginatedPaymentCycles = {
  paymentCycles: PaymentCycleListItem[]
  pagination: {
    totalPages: number
    hasMore: boolean
    currentPage: number
    limit: number
  }
  totalCount: number
}
