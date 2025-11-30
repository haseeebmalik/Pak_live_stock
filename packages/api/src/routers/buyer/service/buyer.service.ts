import type {
  AcceptRejectOfferArgs,
  AcceptRejectOfferResponse,
  BuyerAnalytics,
  CreateReviewArgs,
  CreateReviewResponse,
  GetActivitiesArgs,
  GetActivitiesResponse,
  GetAllOrdersArgs,
  GetAllOrdersResponse,
  GetBuyerAnalyticsArgs,
  GetNegotiationDataArgs,
  GetOrderDetailArgs,
  GetReferralTransactionsArgs,
  GetReferralTransactionsResponse,
  NegotiationData,
  NegotiationOffer,
  OrderDetail,
  RecentOrder,
  ReferralTransaction,
  SendCounterOfferArgs,
  SendCounterOfferResponse,
} from "./buyer.service.types"
import type { EggCategory, EggSize, FarmType, OrderStatus } from "@package/db"

import { buyerRepository } from "../repository/buyer.repository"

class BuyerService {
  public async getBuyerAnalytics({
    userId,
  }: GetBuyerAnalyticsArgs): Promise<BuyerAnalytics> {
    // Get analytics data from repository
    const analyticsData = await buyerRepository.getBuyerAnalytics(userId)

    // Transform the data for API response
    return {
      userId: analyticsData.userId,
      createdAt: analyticsData.createdAt.toISOString(),
      totalOrdersCompleted: analyticsData.totalOrdersCompleted,
      // completedContracts: analyticsData.completedContracts, // Contract-related logic commented out
      completedContracts: 0, // Contract-related logic commented out
      buyerName: analyticsData.buyerName ?? null,
      referralData: analyticsData.referralData
        ? {
            refKey: analyticsData.referralData.refKey,
            totalReferrals: analyticsData.referralData.totalReferrals,
            lastWithdrawal: analyticsData.referralData.lastWithdrawal
              ? {
                  date: analyticsData.referralData.lastWithdrawal.date
                    ? analyticsData.referralData.lastWithdrawal.date.toISOString()
                    : null,
                  amount: analyticsData.referralData.lastWithdrawal.amount,
                }
              : null,
            totalEarned: analyticsData.referralData.totalEarned,
            availableToWithdraw: analyticsData.referralData.availableToWithdraw,
          }
        : undefined,
    }
  }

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
  }: GetAllOrdersArgs): Promise<GetAllOrdersResponse> {
    const usePagination = page !== undefined && limit !== undefined

    // Get orders data from repository
    const ordersData = await buyerRepository.getOrders({
      buyerId: userId,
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
    const totalCount = await buyerRepository.getFilteredOrdersCount({
      buyerId: userId,
      orderId,
      productType,
      dateFilter,
      startDate,
      endDate,
      status,
    })

    // Transform the data for API response (only fields used by OrderListItem component)
    const orders: RecentOrder[] = ordersData.map((order) => ({
      // Core order information
      id: order.id,
      productType: order.productType,
      quantity: order.quantity,
      totalAmount: order.totalAmount,
      status: order.status,
      deliveryDate: order.deliveryDate,
      deliveryTimeSlot: order.deliveryTimeSlot,
      hasOwnVehicle: order.hasOwnVehicle,
      expiresAt: order.expiresAt,
      isRecurringOrder: order.isRecurringOrder,
      // Optional fields for status calculation
      autoConfirmAtIso: order.autoConfirmAt,
      // Offer information for UI calculations
      activeOffersCount: order.activeOffersCount,
      // Delivery address information (only province/district/tehsil are used in component)
      deliveryProvince: order.deliveryProvince,
      deliveryDistrict: order.deliveryDistrict,
      deliveryTehsil: order.deliveryTehsil,
    }))

    // Calculate pagination metadata if pagination is used
    if (usePagination && page && limit) {
      const totalPages = Math.ceil(totalCount / limit)
      const hasNextPage = page < totalPages
      const hasPreviousPage = page > 1

      return {
        orders,
        totalCount,
        currentPage: page,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      }
    }

    // For non-paginated (recent orders), return without pagination metadata
    return {
      orders,
      totalCount,
    }
  }

  public async getOrderDetail({
    userId,
    orderId,
  }: GetOrderDetailArgs): Promise<OrderDetail | null> {
    // Get order detail data from repository
    const orderData = await buyerRepository.getOrderDetail(userId, orderId)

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

      // Transport information
      driverName: orderData.driverName,
      driverPhone: orderData.driverPhone,
      vehicleNumber: orderData.vehicleNumber,
      driverCode: orderData.driverCode,
      codeGeneratedAt: orderData.codeGeneratedAt?.toISOString(),
      codeExpiresAt: orderData.codeExpiresAt?.toISOString(),
      isCodeVerified: orderData.isCodeVerified,
      codeVerifiedAt: orderData.codeVerifiedAt?.toISOString(),

      // Seller information
      sellerInfo: orderData.sellerInfo
        ? {
            ...orderData.sellerInfo,
            joinedDate: orderData.sellerInfo.joinedDate?.toISOString(),
          }
        : undefined,

      // Order lifecycle
      deliveredAt: orderData.deliveredAt?.toISOString(),
      hasReview: orderData.hasReview,

      // Cancellation information
      cancellationReason: orderData.cancellationReason,
      cancelledBy: orderData.cancelledBy,
      cancelledAtStage: orderData.cancelledAtStage,

      // Offer information
      activeOffersCount: orderData.activeOffersCount,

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

  public async getActivities({
    userId,
    page = 1,
    limit = 10,
  }: GetActivitiesArgs): Promise<GetActivitiesResponse> {
    // Get activities data from repository
    const activitiesData = await buyerRepository.getActivities(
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

  public async getNegotiationData({
    userId,
    orderId,
  }: GetNegotiationDataArgs): Promise<NegotiationData> {
    const data = await buyerRepository.getNegotiationData({
      buyerId: userId,
      orderId,
    })

    return {
      order: data.order
        ? {
            id: data.order.id,
            productType: data.order.productType as FarmType,
            productSubType: data.order.productSubType,
            quantity: data.order.quantity,
            deliveryDate: data.order.deliveryDate,
            deliveryTimeSlot: data.order.deliveryTimeSlot,
            hasOwnVehicle: data.order.hasOwnVehicle,
            status: data.order.status as OrderStatus,
            weightRangeInKgPerUnit: data.order.weightRangeInKgPerUnit,
            eggSize: data.order.eggSize as EggSize | undefined,
            eggCategory: data.order.eggCategory as EggCategory | undefined,
          }
        : null,
      offers: data.offers as NegotiationOffer[],
    }
  }

  public async sendCounterOffer({
    userId,
    offerId,
    counterPricePerUnit,
    counterTransportOffer,
  }: SendCounterOfferArgs): Promise<SendCounterOfferResponse> {
    const result = await buyerRepository.createCounterOffer({
      buyerId: userId,
      offerId,
      counterPricePerUnit,
      counterTransportOffer: counterTransportOffer ?? false,
    })
    return {
      offerResponseId: result.offerResponseId,
    }
  }

  public async acceptOffer({
    userId,
    offerId,
  }: AcceptRejectOfferArgs): Promise<AcceptRejectOfferResponse> {
    await buyerRepository.acceptOffer({ buyerId: userId, offerId })
    return { success: true }
  }

  public async rejectOffer({
    userId,
    offerId,
  }: AcceptRejectOfferArgs): Promise<AcceptRejectOfferResponse> {
    await buyerRepository.rejectOffer({ buyerId: userId, offerId })
    return { success: true }
  }

  public async createTransportAssignment({
    userId,
    orderId,
    driverName,
    driverPhone,
    vehicleNumber,
  }: {
    userId: string
    orderId: string
    driverName: string
    driverPhone: string
    vehicleNumber: string
  }) {
    const result = await buyerRepository.createTransportAssignment({
      orderId,
      buyerId: userId,
      driverName,
      driverPhone,
      vehicleNumber,
    })

    return {
      driverCode: result.driverCode,
      codeGeneratedAt: result.codeGeneratedAt.toISOString(),
      codeExpiresAt: result.codeExpiresAt.toISOString(),
    }
  }

  public async regenerateTransportCode({
    userId,
    orderId,
  }: {
    userId: string
    orderId: string
  }) {
    const result = await buyerRepository.regenerateTransportCode({
      orderId,
      buyerId: userId,
    })

    return {
      driverCode: result.driverCode,
      codeGeneratedAt: result.codeGeneratedAt.toISOString(),
      codeExpiresAt: result.codeExpiresAt.toISOString(),
    }
  }

  public async startRide({
    userId,
    orderId,
  }: {
    userId: string
    orderId: string
  }) {
    return await buyerRepository.startRide({
      orderId,
      buyerId: userId,
    })
  }

  public async markBuyerArrivedAtFarm({
    userId,
    orderId,
  }: {
    userId: string
    orderId: string
  }) {
    return await buyerRepository.markBuyerArrivedAtFarmForBuyer(orderId, userId)
  }

  public async createReview({
    userId,
    orderId,
    rating,
    comment,
  }: CreateReviewArgs): Promise<CreateReviewResponse> {
    const review = await buyerRepository.createReview({
      buyerId: userId,
      orderId,
      rating,
      comment: comment ?? null,
    })

    return {
      id: review.id,
      orderId: review.orderId,
      sellerId: review.sellerId,
      rating: review.rating,
      comment: review.comment ?? null,
      createdAt: review.createdAt.toISOString(),
    }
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
    const data = await buyerRepository.getReferralTransactions({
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
}

export const buyerService = new BuyerService()
