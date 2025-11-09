import { db } from "@package/db"
import { getUnitFor } from "@package/utils"
import { TRPCError } from "@trpc/server"

import type {
  GetActivitiesArgs,
  GetActivitiesResponse,
  GetMyBidForOrderArgs,
  GetMyBidForOrderResponse,
  GetOrderDetailForNegotiationArgs,
  GetOrderDetailForNegotiationResponse,
  GetOrdersArgs,
  GetSellerDashboardAnalyticsArgs,
  PlaceBidArgs,
  PlaceBidResponse,
  SellerDashboardAnalytics,
  SellerRecentOrder,
  WithdrawBidArgs,
  WithdrawBidResponse,
} from "./seller.service.types"

import { sellerRepository } from "../repository/seller.repository"

class SellerService {
  /**
   * Get order detail for seller negotiation/bid placement
   * Returns data formatted for SellerNegotiationContext
   */
  public async getOrderDetailForNegotiation({
    orderId,
    sellerId,
  }: GetOrderDetailForNegotiationArgs): Promise<GetOrderDetailForNegotiationResponse | null> {
    const orderData = await sellerRepository.getOrderDetailForNegotiation(
      orderId,
      sellerId
    )

    if (!orderData) {
      return null
    }

    // Get unit label for the product type
    const unit = getUnitFor(orderData.productType)

    // Base response data
    const response: GetOrderDetailForNegotiationResponse = {
      orderId: orderData.id,
      productType: orderData.productType,
      subtype: orderData.productSubType,
      quantity: orderData.quantity,
      unit: orderData.quantityUnit || unit, // Use order's unit if available, otherwise use default
      buyerName: orderData.buyerName,
      deliveryDate: orderData.deliveryDate.toISOString(),
      deliveryTimeSlot: orderData.deliveryTimeSlot,
      deliveryLocation: orderData.deliveryLocation,
      deliveryProvince: orderData.deliveryProvince,
      deliveryDistrict: orderData.deliveryDistrict,
      deliveryTehsil: orderData.deliveryTehsil,
      weightRangeInKgPerUnit: orderData.weightRangeInKgPerUnit,
      hasOwnVehicle: orderData.hasOwnVehicle,
      orderStatus: orderData.status,
      orderExpiresAt: orderData.expiresAt?.toISOString(),
      sellerFarms: orderData.sellerFarms,
    }

    // Only include egg-specific fields when productType is EGG
    if (orderData.productType === "EGG") {
      response.eggSize = orderData.eggSize
      response.eggCategory = orderData.eggCategory
    }

    // Attach seller's bid if exists
    try {
      const myBid = await this.getMyBidForOrder({ sellerId, orderId })
      response.myBid = myBid
    } catch {
      // best-effort; leave myBid undefined/null on error
      response.myBid = null
    }

    return response
  }

  /**
   * Get seller's bid for a specific order
   * Returns bid data formatted for SellerBidData type
   */
  public async getMyBidForOrder({
    sellerId,
    orderId,
  }: GetMyBidForOrderArgs): Promise<GetMyBidForOrderResponse | null> {
    const bidData = await sellerRepository.getMyBidForOrder(sellerId, orderId)

    if (!bidData) {
      return null
    }

    // If there's a counter offer, calculate counter total amount
    // We need to get order quantity to calculate this
    let counterTotalAmount: number | undefined = undefined
    if (bidData.hasCounterOffer && bidData.counterPricePerUnit) {
      const orderData = await sellerRepository.getOrderDetailForNegotiation(
        orderId,
        sellerId
      )
      if (orderData) {
        counterTotalAmount = bidData.counterPricePerUnit * orderData.quantity
      }
    }

    return {
      id: bidData.id,
      orderId: bidData.orderId,
      farmId: bidData.farmId,
      pricePerUnit: bidData.pricePerUnit,
      totalAmount: bidData.totalAmount,
      offersTransport: bidData.offersTransport,
      status: bidData.status,
      bidAttemptNumber: bidData.bidAttemptNumber,
      createdAt: bidData.createdAt,
      expiresAt: bidData.expiresAt,
      hasCounterOffer: bidData.hasCounterOffer,
      counterPricePerUnit: bidData.counterPricePerUnit,
      counterTotalAmount: counterTotalAmount ?? bidData.counterTotalAmount,
      counterTransportOffer: bidData.counterTransportOffer,
      counterOfferCreatedAt: bidData.counterOfferCreatedAt,
      counterOfferExpiresAt: bidData.counterOfferExpiresAt,
      counterOfferAccepted: bidData.counterOfferAccepted,
    }
  }

  /**
   * Place a bid on an order
   * Handles business logic validation and error handling
   */
  public async placeBid(args: PlaceBidArgs): Promise<PlaceBidResponse> {
    // Validate input values
    if (args.pricePerUnit <= 0) {
      throw new TRPCError({
        message: "Price per unit must be greater than 0",
        code: "BAD_REQUEST",
      })
    }

    if (args.totalAmount <= 0) {
      throw new TRPCError({
        message: "Total amount must be greater than 0",
        code: "BAD_REQUEST",
      })
    }

    try {
      const bid = await sellerRepository.placeBid({
        orderId: args.orderId,
        farmId: args.farmId,
        sellerId: args.sellerId,
        pricePerUnit: args.pricePerUnit,
        totalAmount: args.totalAmount,
        offersTransport: args.offersTransport,
      })

      return {
        id: bid.id,
        orderId: bid.orderId,
        farmId: bid.farmId,
        pricePerUnit: bid.pricePerUnit,
        totalAmount: bid.totalAmount,
        offersTransport: bid.offersTransport,
        status: bid.status,
        bidAttemptNumber: bid.bidAttemptNumber,
        expiresAt: bid.expiresAt.toISOString(),
        createdAt: bid.createdAt.toISOString(),
      }
    } catch (error) {
      // Convert repository errors to TRPC errors
      if (error instanceof Error) {
        // Check for specific error messages and convert to appropriate TRPC errors
        if (error.message.includes("not found")) {
          throw new TRPCError({
            message: error.message,
            code: "NOT_FOUND",
          })
        }

        if (
          error.message.includes("do not own") ||
          error.message.includes("not active") ||
          error.message.includes("Maximum bid attempts") ||
          error.message.includes("already have an active bid") ||
          error.message.includes("Cannot place bid") ||
          error.message.includes("expired")
        ) {
          throw new TRPCError({
            message: error.message,
            code: "BAD_REQUEST",
          })
        }
      }

      // Re-throw TRPC errors as-is
      if (error instanceof TRPCError) {
        throw error
      }

      // Unknown errors
      throw new TRPCError({
        message: "Failed to place bid. Please try again.",
        code: "INTERNAL_SERVER_ERROR",
        cause: error,
      })
    }
  }

  /**
   * Withdraw a bid by seller
   */
  public async withdrawBid(
    args: WithdrawBidArgs
  ): Promise<WithdrawBidResponse> {
    try {
      const result = await sellerRepository.withdrawBid({
        sellerId: args.sellerId,
        bidId: args.bidId,
      })

      return {
        id: result.id,
        status: result.status,
        updatedAt: result.updatedAt.toISOString(),
      }
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.message.includes("not found") ||
          error.message.includes("does not belong")
        ) {
          throw new TRPCError({ message: error.message, code: "NOT_FOUND" })
        }
        if (
          error.message.includes("Cannot withdraw") ||
          error.message.includes("expired") ||
          error.message.includes("already finalized")
        ) {
          throw new TRPCError({ message: error.message, code: "BAD_REQUEST" })
        }
      }

      if (error instanceof TRPCError) throw error

      throw new TRPCError({
        message: "Failed to withdraw bid. Please try again.",
        code: "INTERNAL_SERVER_ERROR",
        cause: error,
      })
    }
  }

  /**
   * Seller dashboard analytics (lightweight, on-demand)
   */
  public async getDashboardAnalytics({
    userId,
  }: GetSellerDashboardAnalyticsArgs): Promise<SellerDashboardAnalytics> {
    const createdAt = await sellerRepository.getUserCreatedAt(userId)

    // Fetch all metrics in parallel for better performance
    const [
      ordersCompleted,
      totalEarnings,
      totalActiveDays,
      ordersSinceLastAnalysis,
      avgRatingSinceLastAnalysis,
      reportsSinceLastAnalysis,
    ] = await Promise.all([
      sellerRepository.getLifetimeCompletedOrdersCount(userId),
      sellerRepository.getLifetimeEarningsForSeller(userId),
      sellerRepository.getTotalActiveDays(userId),
      sellerRepository.getCompletedOrdersSinceLastAnalysis(userId),
      sellerRepository.getAverageRatingSinceLastAnalysis(userId),
      sellerRepository.getReportsCountSinceLastAnalysis(userId),
    ])

    // Prefer next evaluation date from repository (SellerMetrics); fallback to computing from account creation
    const nextEvaluationFromMetrics =
      await sellerRepository.getNextEvaluationDateForSeller(userId)

    let nextEval: Date
    if (nextEvaluationFromMetrics) {
      nextEval = nextEvaluationFromMetrics
    } else {
      const now = new Date()
      const cycleMs = 60 * 24 * 60 * 60 * 1000
      const createdTime = createdAt.getTime()
      const elapsed = now.getTime() - createdTime
      const cyclesElapsed = Math.floor(elapsed / cycleMs)
      nextEval = new Date(createdTime + (cyclesElapsed + 1) * cycleMs)
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { sellerLevel: true, name: true },
    })

    return {
      userId,
      sellerLevel: user?.sellerLevel ?? null,
      sellerSinceIso: createdAt.toISOString(),
      nextEvaluationDateIso: nextEval.toISOString(),
      totalOrdersCompleted: ordersCompleted,
      totalEarningsLifetime: Number(totalEarnings),
      userName: user?.name ?? null,
      totalActiveDays,
      ordersCompletedSinceLastAnalysis: ordersSinceLastAnalysis,
      averageRatingSinceLastAnalysis: Number(avgRatingSinceLastAnalysis),
      reportsCountSinceLastAnalysis: reportsSinceLastAnalysis,
    }
  }

  /**
   * Get orders for a seller
   * Returns orders where seller has placed a bid, formatted for the frontend
   * Supports pagination when page and limit are provided
   */
  public async getOrders({
    userId,
    page,
    limit,
    orderId,
    productType,
    dateFilter,
    startDate,
    endDate,
    status,
  }: GetOrdersArgs): Promise<{
    orders: SellerRecentOrder[]
    totalCount: number
    currentPage?: number
    totalPages?: number
    hasNextPage?: boolean
    hasPreviousPage?: boolean
  }> {
    const usePagination = page !== undefined && limit !== undefined

    // Get orders data from repository
    const ordersData = await sellerRepository.getOrders({
      sellerId: userId,
      page,
      limit,
      orderId,
      productType,
      dateFilter,
      startDate,
      endDate,
      status,
    })

    // Get filtered count - this ensures totalCount matches the filtered results
    const totalCount = await sellerRepository.getFilteredOrdersCount({
      sellerId: userId,
      orderId,
      productType,
      dateFilter,
      startDate,
      endDate,
      status,
    })

    // Transform the data for API response (only fields used in UI list item)
    const orders = ordersData.map((order) => ({
      // Core order information
      id: order.id,
      productType: order.productType,
      quantity: order.quantity,
      totalAmount: order.totalAmount,
      status: order.status,
      deliveryDate: order.deliveryDate,
      deliveryTimeSlot: order.deliveryTimeSlot,
      expiresAt: order.expiresAt,
      // Buyer information (only what's displayed)
      buyerName: order.buyerName,
      buyerLocation: order.buyerLocation,
      // Delivery location details
      deliveryTehsil: order.deliveryTehsil,
      deliveryDistrict: order.deliveryDistrict,
      deliveryProvince: order.deliveryProvince,
      // Bid information for UI calculations (seller's own bid only)
      myBidStatus: order.myBidStatus,
      bidExpiresAt: order.bidExpiresAt,
    }))

    // Calculate pagination metadata if pagination is used
    if (usePagination && limit) {
      const totalPages = Math.ceil(totalCount / limit)
      const currentPageNum = page || 1
      const hasNextPage = currentPageNum < totalPages
      const hasPreviousPage = currentPageNum > 1

      return {
        orders,
        totalCount,
        currentPage: currentPageNum,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      }
    }

    return {
      orders,
      totalCount,
    }
  }

  /**
   * Get activities for a seller
   * Returns activities for orders where seller has placed bids
   */
  public async getActivities({
    userId,
    page = 1,
    limit = 10,
  }: GetActivitiesArgs): Promise<GetActivitiesResponse> {
    // Get activities data from repository
    const activitiesData = await sellerRepository.getActivities(
      userId,
      page,
      limit
    )

    // Transform the data for API response
    const activities = activitiesData.activities.map((activity) => ({
      id: activity.id,
      orderId: activity.orderId,
      activityType: activity.activityType,
      description: activity.description,
      metadata: activity.metadata,
      createdAt: activity.createdAt.toISOString(),
      performedById: activity.performedById,
      orderProductType: activity.orderProductType,
    }))

    const totalPages = Math.ceil(activitiesData.totalCount / limit)
    const hasNextPage = page < totalPages
    const hasPreviousPage = page > 1

    return {
      activities,
      totalCount: activitiesData.totalCount,
      currentPage: page,
      totalPages,
      hasNextPage,
      hasPreviousPage,
    }
  }
}

export const sellerService = new SellerService()
