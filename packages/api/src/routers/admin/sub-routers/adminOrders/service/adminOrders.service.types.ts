import type {
  CreateFakeOrderInput,
  OrdersPaginationInput,
} from "./adminOrders.input"

export type GetOrdersArgs = {
  input: OrdersPaginationInput
}

export type CreateFakeOrderArgs = {
  input: CreateFakeOrderInput
  adminUserId: string
}

export type GetOffersForOrderArgs = {
  orderId: string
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
  isAdminCreated: boolean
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
