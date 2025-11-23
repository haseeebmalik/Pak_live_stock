/* eslint-disable max-lines */
import { db } from "@package/db"
import { getUnitFor } from "@package/utils"
import { TRPCError } from "@trpc/server"

import type {
  AcceptCounterOfferArgs,
  AcceptCounterOfferResponse,
  GetActivitiesArgs,
  GetActivitiesResponse,
  GetMyBidForOrderArgs,
  GetMyBidForOrderResponse,
  GetOrderDetailArgs,
  GetOrderDetailForNegotiationArgs,
  GetOrderDetailForNegotiationResponse,
  GetOrdersArgs,
  GetReferralTransactionsArgs,
  GetReferralTransactionsResponse,
  GetSellerDashboardAnalyticsArgs,
  GetServiceFeeTransactionsArgs,
  GetServiceFeeTransactionsResponse,
  MarkOrderDeliveredArgs,
  MarkOrderDeliveredResponse,
  PlaceBidArgs,
  PlaceBidResponse,
  ReferralTransaction,
  RejectCounterOfferArgs,
  RejectCounterOfferResponse,
  SellerDashboardAnalytics,
  SellerOrderDetail,
  SellerRecentOrder,
  ServiceFeeTransaction,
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
      bidResponseId: bidData.bidResponseId,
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
          error.message.includes("You already have an accepted bid") ||
          error.message.includes("Cannot place bid") ||
          error.message.includes("expired") ||
          error.message.includes("Insufficient capacity") ||
          error.message.includes("Order must be in ORDER_PENDING")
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

      // Handle Prisma errors
      if (error && typeof error === "object" && "code" in error) {
        // Prisma error codes: P2002 (unique constraint), P2003 (foreign key), etc.
        const prismaError = error as { code?: string; message?: string }
        if (prismaError.code === "P2002") {
          throw new TRPCError({
            message: "A bid with these details already exists.",
            code: "BAD_REQUEST",
          })
        }
        if (prismaError.code === "P2003") {
          throw new TRPCError({
            message:
              "Invalid reference. Please check your order or farm details.",
            code: "BAD_REQUEST",
          })
        }
        // For other Prisma errors, try to use the message if available
        if (prismaError.message) {
          throw new TRPCError({
            message: prismaError.message,
            code: "BAD_REQUEST",
          })
        }
      }

      // Handle transaction-related errors
      if (error instanceof Error) {
        if (
          error.message.includes("Transaction already closed") ||
          error.message.includes("Transaction API error") ||
          error.message.includes("Could not perform operation")
        ) {
          throw new TRPCError({
            message: "Transaction failed. Please try again in a moment.",
            code: "INTERNAL_SERVER_ERROR",
            cause: error,
          })
        }
      }

      // Unknown errors - include error message if it's an Error instance
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to place bid. Please try again."

      throw new TRPCError({
        message: errorMessage,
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
   *
   * IMPORTANT: totalEarningsLifetime only includes earnings from order sales
   * (order totalAmount - commission). Referral earnings are calculated separately
   * and returned in referralData, displayed separately in the UI below the analytics card.
   */
  public async getDashboardAnalytics({
    userId,
  }: GetSellerDashboardAnalyticsArgs): Promise<SellerDashboardAnalytics> {
    const createdAt = await sellerRepository.getUserCreatedAt(userId)

    // Fetch all metrics in parallel for better performance
    // Note: totalEarnings excludes referral earnings - those are fetched separately below
    const [
      ordersCompleted,
      totalEarnings,
      totalActiveDays,
      ordersSinceLastAnalysis,
      avgRatingSinceLastAnalysis,
      reportsSinceLastAnalysis,
    ] = await Promise.all([
      sellerRepository.getLifetimeCompletedOrdersCount(userId),
      sellerRepository.getLifetimeEarningsForSeller(userId), // Order-based earnings only (excludes referral earnings)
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

    // Fetch referral data and commission data in parallel
    const [referralData, commissionData] = await Promise.all([
      sellerRepository.getReferralData(userId),
      sellerRepository.getCommissionData(userId),
    ])

    return {
      userId,
      sellerLevel: user?.sellerLevel ?? null,
      sellerSinceIso: createdAt.toISOString(),
      nextEvaluationDateIso: nextEval.toISOString(),
      totalOrdersCompleted: ordersCompleted,
      // Order-based earnings only (excludes referral earnings - see referralData below)
      totalEarningsLifetime: Number(totalEarnings),
      userName: user?.name ?? null,
      totalActiveDays,
      ordersCompletedSinceLastAnalysis: ordersSinceLastAnalysis,
      averageRatingSinceLastAnalysis: Number(avgRatingSinceLastAnalysis),
      reportsCountSinceLastAnalysis: reportsSinceLastAnalysis,
      // Referral earnings are separate and displayed below analytics card in UI
      referralData: {
        refKey: referralData.refKey,
        totalReferrals: referralData.totalReferrals,
        lastWithdrawal: referralData.lastWithdrawal
          ? {
              date: referralData.lastWithdrawal.date
                ? referralData.lastWithdrawal.date.toISOString()
                : null,
              amount: referralData.lastWithdrawal.amount,
            }
          : null,
        totalEarned: referralData.totalEarned,
        availableToWithdraw: referralData.availableToWithdraw,
      },
      // Commission/Service fee data
      commissionData: {
        totalPending: commissionData.totalPending,
        activeCycle: commissionData.activeCycle
          ? {
              id: commissionData.activeCycle.id,
              payableAmount: commissionData.activeCycle.payableAmount,
              dueDate: commissionData.activeCycle.dueDate.toISOString(),
              daysRemaining: commissionData.activeCycle.daysRemaining,
              daysOverdue: commissionData.activeCycle.daysOverdue,
              lateFee: commissionData.activeCycle.lateFee,
              totalAmount: commissionData.activeCycle.totalAmount,
              status: commissionData.activeCycle.status,
              ordersCount: commissionData.activeCycle.ordersCount,
            }
          : null,
        nextCycleAmount: commissionData.nextCycleAmount,
        totalPaid: commissionData.totalPaid,
      },
    }
  }

  /**
   * Get service fee/commission data separately from analytics
   * This allows for independent caching and more frequent refreshes
   * Useful when service fee data needs to be updated more often (e.g., active cycles with countdown)
   */
  public async getServiceFeeData({ userId }: { userId: string }): Promise<{
    totalPending: number
    activeCycle: {
      id: string
      payableAmount: number
      dueDate: string
      daysRemaining: number
      daysOverdue: number
      lateFee: number
      totalAmount: number
      status: "ACTIVE" | "OVERDUE"
      ordersCount: number
    } | null
    nextCycleAmount: number
    totalPaid: number
  }> {
    const commissionData = await sellerRepository.getCommissionData(userId)

    return {
      totalPending: commissionData.totalPending,
      activeCycle: commissionData.activeCycle
        ? {
            id: commissionData.activeCycle.id,
            payableAmount: commissionData.activeCycle.payableAmount,
            dueDate: commissionData.activeCycle.dueDate.toISOString(),
            daysRemaining: commissionData.activeCycle.daysRemaining,
            daysOverdue: commissionData.activeCycle.daysOverdue,
            lateFee: commissionData.activeCycle.lateFee,
            totalAmount: commissionData.activeCycle.totalAmount,
            status: commissionData.activeCycle.status,
            ordersCount: commissionData.activeCycle.ordersCount,
          }
        : null,
      nextCycleAmount: commissionData.nextCycleAmount,
      totalPaid: commissionData.totalPaid,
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

  /**
   * Accept a counter offer from buyer
   */
  public async acceptCounterOffer(
    args: AcceptCounterOfferArgs
  ): Promise<AcceptCounterOfferResponse> {
    try {
      return await sellerRepository.acceptCounterOffer({
        sellerId: args.sellerId,
        bidResponseId: args.bidResponseId,
      })
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.message.includes("not found") ||
          error.message.includes("does not belong")
        ) {
          throw new TRPCError({ message: error.message, code: "NOT_FOUND" })
        }
        if (
          error.message.includes("already been") ||
          error.message.includes("no longer pending") ||
          error.message.includes("Invalid")
        ) {
          throw new TRPCError({ message: error.message, code: "BAD_REQUEST" })
        }
      }
      if (error instanceof TRPCError) throw error
      throw new TRPCError({
        message: "Failed to accept counter offer. Please try again.",
        code: "INTERNAL_SERVER_ERROR",
        cause: error,
      })
    }
  }

  /**
   * Reject a counter offer from buyer
   */
  public async rejectCounterOffer(
    args: RejectCounterOfferArgs
  ): Promise<RejectCounterOfferResponse> {
    try {
      return await sellerRepository.rejectCounterOffer({
        sellerId: args.sellerId,
        bidResponseId: args.bidResponseId,
      })
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.message.includes("not found") ||
          error.message.includes("does not belong")
        ) {
          throw new TRPCError({ message: error.message, code: "NOT_FOUND" })
        }
        if (
          error.message.includes("already been") ||
          error.message.includes("Unable to reject")
        ) {
          throw new TRPCError({ message: error.message, code: "BAD_REQUEST" })
        }
      }
      if (error instanceof TRPCError) throw error
      throw new TRPCError({
        message: "Failed to reject counter offer. Please try again.",
        code: "INTERNAL_SERVER_ERROR",
        cause: error,
      })
    }
  }

  /**
   * Get order detail for seller
   * Returns comprehensive order information with conditional fields based on status
   */
  public async getOrderDetail({
    userId,
    orderId,
  }: GetOrderDetailArgs): Promise<SellerOrderDetail | null> {
    // Get order detail data from repository
    const orderData = await sellerRepository.getOrderDetail(userId, orderId)

    if (!orderData) {
      return null
    }

    // Transform the data for API response
    return {
      // Basic order information
      id: orderData.id,
      buyerId: orderData.buyerId,
      farmId: orderData.farmId,
      productType: orderData.productType,
      productSubType: orderData.productSubType,
      quantity: orderData.quantity,
      totalAmount: orderData.totalAmount,
      pricePerUnit: orderData.pricePerUnit,
      status: orderData.status,
      createdAt: orderData.createdAt.toISOString(),
      updatedAt: orderData.updatedAt.toISOString(),
      deliveryDate: orderData.deliveryDate.toISOString().split("T")[0], // Format as YYYY-MM-DD
      deliveryTimeSlot: orderData.deliveryTimeSlot,
      hasOwnVehicle: orderData.hasOwnVehicle,
      expiresAt: orderData.expiresAt?.toISOString(),
      isRecurringOrder: orderData.isRecurringOrder,
      autoConfirm: orderData.autoConfirm,
      autoConfirmAt: orderData.autoConfirmAt?.toISOString(),
      adminNotes: orderData.adminNotes,

      // Product-specific details
      weightRangeInKgPerUnit: orderData.weightRangeInKgPerUnit,
      eggSize: orderData.eggSize,
      eggCategory: orderData.eggCategory,

      // Delivery information
      deliveryLocation: orderData.deliveryLocation,
      deliveryProvince: orderData.deliveryProvince,
      deliveryDistrict: orderData.deliveryDistrict,
      deliveryTehsil: orderData.deliveryTehsil,
      specialRequirements: orderData.specialRequirements,

      // Transport information (conditional - only when dispatched/arrived/delivered)
      driverName: orderData.driverName,
      driverPhone: orderData.driverPhone,
      vehicleNumber: orderData.vehicleNumber,
      // Transport code fields (only when order is confirmed and seller is offering transport)
      driverCode: orderData.driverCode,
      codeGeneratedAt: orderData.codeGeneratedAt?.toISOString(),
      codeExpiresAt: orderData.codeExpiresAt?.toISOString(),
      isCodeVerified: orderData.isCodeVerified,
      isSellerSelfDispatching: orderData.isSellerSelfDispatching ?? false,

      // Buyer information (conditional - only when confirmed or later)
      buyerInfo: orderData.buyerInfo,

      // Order lifecycle
      deliveredAt: orderData.deliveredAt?.toISOString(),
      hasReview: orderData.hasReview,

      // Cancellation information
      cancellationReason: orderData.cancellationReason,
      cancelledBy: orderData.cancelledBy,
      cancelledAtStage: orderData.cancelledAtStage,

      // Bid information
      activeBidsCount: orderData.activeBidsCount,
      myBidStatus: orderData.myBidStatus,
      bidExpiresAt: orderData.bidExpiresAt?.toISOString(),
      hasMyBid: orderData.hasMyBid,
      hasCounterOffer: orderData.hasCounterOffer,

      // Contract information
      contractId: orderData.contractId,
      contractOrderSeq: orderData.contractOrderSeq,

      // Timeline data
      timeline: {
        placedAt: orderData.timeline.placedAt.toISOString(),
        confirmedAt: orderData.timeline.confirmedAt?.toISOString(),
        dispatchedAt: orderData.timeline.dispatchedAt?.toISOString(),
        buyerOnWayAt: orderData.timeline.buyerOnWayAt?.toISOString(),
        arrivedAt: orderData.timeline.arrivedAt?.toISOString(),
        buyerArrivedAt: orderData.timeline.buyerArrivedAt?.toISOString(),
        deliveredAt: orderData.timeline.deliveredAt?.toISOString(),
        cancelledAt: orderData.timeline.cancelledAt?.toISOString(),
        scheduledFor: orderData.timeline.scheduledFor?.toISOString(),
        scheduledWindow: orderData.timeline.scheduledWindow,
        pendingAt: orderData.timeline.pendingAt?.toISOString(),
      },
    }
  }

  /**
   * Mark order as delivered by seller
   * Used when buyer has own vehicle and has arrived at the farm
   * Returns updated order detail data
   */
  public async markOrderDelivered({
    orderId,
    userId,
  }: MarkOrderDeliveredArgs): Promise<MarkOrderDeliveredResponse> {
    try {
      // Call repository method to mark order as delivered
      const orderData = await sellerRepository.markOrderDelivered(
        orderId,
        userId
      )

      // Transform the data for API response (same as getOrderDetail)
      return {
        // Basic order information
        id: orderData.id,
        buyerId: orderData.buyerId,
        farmId: orderData.farmId,
        productType: orderData.productType,
        productSubType: orderData.productSubType,
        quantity: orderData.quantity,
        totalAmount: orderData.totalAmount,
        pricePerUnit: orderData.pricePerUnit,
        status: orderData.status,
        createdAt: orderData.createdAt.toISOString(),
        updatedAt: orderData.updatedAt.toISOString(),
        deliveryDate: orderData.deliveryDate.toISOString().split("T")[0], // Format as YYYY-MM-DD
        deliveryTimeSlot: orderData.deliveryTimeSlot,
        hasOwnVehicle: orderData.hasOwnVehicle,
        expiresAt: orderData.expiresAt?.toISOString(),
        isRecurringOrder: orderData.isRecurringOrder,
        autoConfirm: orderData.autoConfirm,
        autoConfirmAt: orderData.autoConfirmAt?.toISOString(),
        adminNotes: orderData.adminNotes,

        // Product-specific details
        weightRangeInKgPerUnit: orderData.weightRangeInKgPerUnit,
        eggSize: orderData.eggSize,
        eggCategory: orderData.eggCategory,

        // Delivery information
        deliveryLocation: orderData.deliveryLocation,
        deliveryProvince: orderData.deliveryProvince,
        deliveryDistrict: orderData.deliveryDistrict,
        deliveryTehsil: orderData.deliveryTehsil,
        specialRequirements: orderData.specialRequirements,

        // Transport information (conditional - only when dispatched/arrived/delivered)
        driverName: orderData.driverName,
        driverPhone: orderData.driverPhone,
        vehicleNumber: orderData.vehicleNumber,
        isSellerSelfDispatching: orderData.isSellerSelfDispatching ?? false,

        // Buyer information (conditional - only when confirmed or later)
        buyerInfo: orderData.buyerInfo,

        // Order lifecycle
        deliveredAt: orderData.deliveredAt?.toISOString(),
        hasReview: orderData.hasReview,

        // Cancellation information
        cancellationReason: orderData.cancellationReason,
        cancelledBy: orderData.cancelledBy,
        cancelledAtStage: orderData.cancelledAtStage,

        // Bid information
        activeBidsCount: orderData.activeBidsCount,
        myBidStatus: orderData.myBidStatus,
        bidExpiresAt: orderData.bidExpiresAt?.toISOString(),
        hasMyBid: orderData.hasMyBid,
        hasCounterOffer: orderData.hasCounterOffer,

        // Contract information
        contractId: orderData.contractId,
        contractOrderSeq: orderData.contractOrderSeq,

        // Timeline data
        timeline: {
          placedAt: orderData.timeline.placedAt.toISOString(),
          confirmedAt: orderData.timeline.confirmedAt?.toISOString(),
          dispatchedAt: orderData.timeline.dispatchedAt?.toISOString(),
          buyerOnWayAt: orderData.timeline.buyerOnWayAt?.toISOString(),
          arrivedAt: orderData.timeline.arrivedAt?.toISOString(),
          buyerArrivedAt: orderData.timeline.buyerArrivedAt?.toISOString(),
          deliveredAt: orderData.timeline.deliveredAt?.toISOString(),
          cancelledAt: orderData.timeline.cancelledAt?.toISOString(),
          scheduledFor: orderData.timeline.scheduledFor?.toISOString(),
          scheduledWindow: orderData.timeline.scheduledWindow,
          pendingAt: orderData.timeline.pendingAt?.toISOString(),
        },
      }
    } catch (error) {
      // Convert repository errors to TRPC errors
      if (error instanceof Error) {
        if (
          error.message.includes("not found") ||
          error.message.includes("permission")
        ) {
          throw new TRPCError({
            message: error.message,
            code: "NOT_FOUND",
          })
        }
        if (
          error.message.includes("does not have buyer's own vehicle") ||
          error.message.includes("Cannot mark as delivered")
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
      // Unknown errors - include error message if it's an Error instance
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to mark order as delivered. Please try again."

      throw new TRPCError({
        message: errorMessage,
        code: "INTERNAL_SERVER_ERROR",
        cause: error,
      })
    }
  }

  public async createTransportAssignment({
    userId,
    orderId,
    driverName,
    driverPhone,
    vehicleNumber,
    isSellerDriver = false,
  }: {
    userId: string
    orderId: string
    driverName: string
    driverPhone: string
    vehicleNumber: string
    isSellerDriver?: boolean
  }) {
    const result = await sellerRepository.createTransportAssignment({
      orderId,
      sellerId: userId,
      driverName,
      driverPhone,
      vehicleNumber,
      isSellerDriver,
    })

    return {
      driverCode: result.driverCode,
      codeGeneratedAt: result.codeGeneratedAt
        ? result.codeGeneratedAt.toISOString()
        : undefined,
      codeExpiresAt: result.codeExpiresAt
        ? result.codeExpiresAt.toISOString()
        : undefined,
    }
  }

  public async regenerateTransportCode({
    userId,
    orderId,
  }: {
    userId: string
    orderId: string
  }) {
    const result = await sellerRepository.regenerateTransportCode({
      orderId,
      sellerId: userId,
    })

    return {
      driverCode: result.driverCode,
      codeGeneratedAt: result.codeGeneratedAt.toISOString(),
      codeExpiresAt: result.codeExpiresAt.toISOString(),
    }
  }

  public async startDispatch({
    userId,
    orderId,
  }: {
    userId: string
    orderId: string
  }) {
    return await sellerRepository.startDispatch({
      orderId,
      sellerId: userId,
    })
  }

  public async markSellerArrivedAtBuyer({
    userId,
    orderId,
  }: {
    userId: string
    orderId: string
  }) {
    return await sellerRepository.markSellerArrivedAtBuyer({
      orderId,
      sellerId: userId,
    })
  }

  public async getReferralTransactions({
    userId,
    limit = 15,
    startDate,
    endDate,
    cursor,
  }: GetReferralTransactionsArgs): Promise<GetReferralTransactionsResponse> {
    // Fetch transactions using cursor-based pagination
    // Cursor is the date of the last transaction from previous page
    // This allows us to fetch only new records, not re-fetch previous ones
    const data = await sellerRepository.getReferralTransactions({
      referrerId: userId,
      limit,
      startDate,
      endDate,
      cursor, // Pass cursor to filter records before this date
    })

    // Combine earnings and withdrawals into a single array
    const transactions: ReferralTransaction[] = [
      ...data.earnings.map((earning) => ({
        id: earning.id,
        type: "EARNING" as const,
        amount: earning.amount,
        date: earning.earnedAt.toISOString(),
      })),
      ...data.withdrawals.map((withdrawal) => ({
        id: withdrawal.id,
        type: "WITHDRAWAL" as const,
        amount: withdrawal.amount,
        date: withdrawal.requestedAt.toISOString(),
      })),
    ]

    // Sort by date (most recent first)
    transactions.sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime()
    })

    // Get transactions for current page (first 'limit' records)
    const paginatedTransactions = transactions.slice(0, limit)

    // Check if there are more records
    const hasMore = transactions.length > limit

    // Set next cursor to the date of the last transaction in this page
    const nextCursor =
      paginatedTransactions.length > 0
        ? paginatedTransactions[paginatedTransactions.length - 1]?.date
        : undefined

    return {
      transactions: paginatedTransactions,
      hasMore,
      nextCursor,
    }
  }

  public async getServiceFeeTransactions({
    userId,
    limit = 15,
    startDate,
    endDate,
    cursor,
  }: GetServiceFeeTransactionsArgs): Promise<GetServiceFeeTransactionsResponse> {
    // Fetch transactions using cursor-based pagination
    // Cursor is the date of the last transaction from previous page
    // This allows us to fetch only new records, not re-fetch previous ones
    const data = await sellerRepository.getServiceFeeTransactions({
      sellerId: userId,
      limit,
      startDate,
      endDate,
      cursor, // Pass cursor to filter records before this date
    })

    // Map transactions to the expected format
    const transactions: ServiceFeeTransaction[] = data.transactions.map(
      (transaction) => ({
        id: transaction.id,
        type: "PAYMENT" as const,
        amount: transaction.amount,
        date: transaction.createdAt.toISOString(),
        status: transaction.status,
      })
    )

    // Sort by date (most recent first) - already sorted by repository, but ensure consistency
    transactions.sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime()
    })

    // Get transactions for current page (first 'limit' records)
    const paginatedTransactions = transactions.slice(0, limit)

    // Check if there are more records
    const hasMore = transactions.length > limit

    // Set next cursor to the date of the last transaction in this page
    const nextCursor =
      paginatedTransactions.length > 0
        ? paginatedTransactions[paginatedTransactions.length - 1]?.date
        : undefined

    return {
      transactions: paginatedTransactions,
      hasMore,
      nextCursor,
    }
  }
}

export const sellerService = new SellerService()
