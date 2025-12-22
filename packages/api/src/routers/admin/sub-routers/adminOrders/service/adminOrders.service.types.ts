import type { OrdersPaginationInput } from "./adminOrders.input"

export type GetOrdersArgs = {
  input: OrdersPaginationInput
}

export type OrderListItem = {
  id: string
  status: string
  sellerId: string | null
  buyerId: string
  createdAt: Date
  pricePerUnit: string | null
  quantity: string
  deliveryProvince: string
  // Additional fields for display
  buyerName: string | null
  buyerEmail: string | null
  sellerName: string | null
  sellerEmail: string | null
  farmName: string | null
  productType: string
  totalAmount: string | null
}

export type PaginatedOrders = {
  orders: OrderListItem[]
  pagination: {
    totalPages: number
    hasMore: boolean
    currentPage: number
    limit: number
  }
  totalCount: number
}
