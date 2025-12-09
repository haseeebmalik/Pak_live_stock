/**
 * Seller metrics type used for analytics and dashboard display
 */
export type SellerMetrics = {
  userId: string
  sellerName?: string | null
  createdAt: string

  // Lifetime metrics
  lifetimeOrders: number
  lifetimeEarnings: string
  sellerRating: number | null
  sellerReviewCount: number
}
