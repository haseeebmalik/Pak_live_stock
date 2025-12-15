/*eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition, max-lines */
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
import { db } from "@package/db"
import { BUYER_SERVICE_FEE, getUnitFor } from "@package/utils"
// import { TRPCError } from "@trpc/server"
import { setVapidDetails, sendNotification } from "web-push"

import { buyerRepository } from "../repository/buyer.repository"

class BuyerService {
  /**
   * Helper function to send push notification to a user
   * Fails silently to not interrupt the main flow
   */
  private async sendPushNotificationToUser(
    userId: string,
    payload: {
      title: string
      body: string
      url?: string
      icon?: string
    }
  ): Promise<void> {
    try {
      // Check if VAPID keys are configured
      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY
      const vapidSubject =
        process.env.VAPID_SUBJECT || "mailto:admin@example.com"

      if (!vapidPublicKey || !vapidPrivateKey) {
        // VAPID keys not configured, skip push notification
        // console.log("Push notifications not configured - skipping")
        return
      }

      // Initialize web-push
      setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey)

      // Get user's subscriptions
      const subscriptions = await db.pushSubscription.findMany({
        where: { userId },
      })

      if (subscriptions.length === 0) {
        // User has no subscriptions, nothing to send
        return
      }

      // Prepare notification payload with action button
      const notificationPayload = JSON.stringify({
        ...payload,
        timestamp: Date.now(),
        data: {
          url: payload.url || "/",
        },
        actions: payload.url
          ? [
              {
                action: "view-detail",
                title: "View Detail",
              },
            ]
          : [],
      })

      // Send notifications to all user's devices
      await Promise.allSettled(
        subscriptions.map(async (subscription) => {
          try {
            await sendNotification(
              {
                endpoint: subscription.endpoint,
                keys: {
                  p256dh: subscription.p256dh,
                  auth: subscription.auth,
                },
              },
              notificationPayload
            )
          } catch (error) {
            // If subscription is invalid, remove it
            if (
              error instanceof Error &&
              (error.message.includes("410") ||
                error.message.includes("expired") ||
                error.message.includes("invalid"))
            ) {
              await db.pushSubscription.delete({
                where: { id: subscription.id },
              })
            }
            // Silently fail for individual subscription errors
          }
        })
      )
    } catch (error) {
      // Log error but don't throw - push notification failure shouldn't break the main flow
      // console.log("Failed to send push notification:", error)
    }
  }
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
      buyerServiceFee: orderData.buyerServiceFee,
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

    // Get offer with farm to find sellerId for push notification
    const offer = await db.offer.findUnique({
      where: { id: offerId },
      include: {
        farm: {
          select: {
            ownerId: true,
          },
        },
        order: {
          select: {
            id: true,
            quantity: true,
            productType: true,
            buyerServiceFee: true,
          },
        },
      },
    })

    // Send push notification to seller (non-blocking)
    if (offer?.farm?.ownerId) {
      // Get buyer service fee from order or use constant as fallback
      const buyerServiceFee = offer.order.buyerServiceFee
        ? Number(offer.order.buyerServiceFee)
        : BUYER_SERVICE_FEE

      // Calculate counter total amount
      const qtyMatch = offer.order.quantity.match(/\d+[\d,]*/)
      const orderQuantity = qtyMatch
        ? parseInt(qtyMatch[0].replace(/,/g, ""), 10)
        : 1
      const counterTotalAmount = counterPricePerUnit * orderQuantity
      const totalAmountWithFee = counterTotalAmount + buyerServiceFee

      // Get unit label for the product type
      const unit = getUnitFor(offer.order.productType)

      // Format prices for notification
      const formattedPricePerUnit = new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        minimumFractionDigits: 0,
      }).format(counterPricePerUnit)

      const formattedTotalAmount = new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        minimumFractionDigits: 0,
      }).format(totalAmountWithFee)

      this.sendPushNotificationToUser(offer.farm.ownerId, {
        title: "Counter Offer Received",
        body: `A buyer respond to your offer with ${formattedPricePerUnit}/${unit}, Total: ${formattedTotalAmount}. OrderId: ${offer.order.id}`,
        url: `/seller/orders/${offer.order.id}/negotiate`,
      }).catch(() => {
        // Already handled in the function, but catch here to be safe
      })
    }

    return {
      offerResponseId: result.offerResponseId,
    }
  }

  public async acceptOffer({
    userId,
    offerId,
  }: AcceptRejectOfferArgs): Promise<AcceptRejectOfferResponse> {
    // Get offer details before accepting (to get sellerId and order info for notification)
    const offer = await db.offer.findUnique({
      where: { id: offerId },
      select: {
        pricePerUnit: true,
        totalAmount: true,
        farm: {
          select: {
            ownerId: true,
          },
        },
        order: {
          select: {
            id: true,
            quantity: true,
            productType: true,
            buyerServiceFee: true,
          },
        },
      },
    })

    await buyerRepository.acceptOffer({ buyerId: userId, offerId })

    // Send push notification to seller (non-blocking)
    if (offer?.farm?.ownerId) {
      // Get buyer service fee from order or use constant as fallback
      const buyerServiceFee = offer.order.buyerServiceFee
        ? Number(offer.order.buyerServiceFee)
        : BUYER_SERVICE_FEE

      // Calculate total amount including buyer service fee
      const totalAmountWithFee = Number(offer.totalAmount) + buyerServiceFee

      // Get unit label for the product type
      const unit = getUnitFor(offer.order.productType)

      // Format prices for notification
      const formattedPricePerUnit = new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        minimumFractionDigits: 0,
      }).format(Number(offer.pricePerUnit))

      const formattedTotalAmount = new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        minimumFractionDigits: 0,
      }).format(totalAmountWithFee)

      this.sendPushNotificationToUser(offer.farm.ownerId, {
        title: "Offer Accepted!",
        body: `Your offer of ${formattedPricePerUnit}/${unit}, Total: ${formattedTotalAmount} has been accepted by the buyer. Your order is confirmed now! OrderId: ${offer.order.id}`,
        url: `/seller/orders/${offer.order.id}`,
      }).catch(() => {
        // Already handled in the function, but catch here to be safe
      })
    }

    return { success: true }
  }

  public async rejectOffer({
    userId,
    offerId,
  }: AcceptRejectOfferArgs): Promise<AcceptRejectOfferResponse> {
    // Get offer details before rejecting (to get sellerId and order info for notification)
    const offer = await db.offer.findUnique({
      where: { id: offerId },
      select: {
        pricePerUnit: true,
        totalAmount: true,
        farm: {
          select: {
            ownerId: true,
          },
        },
        order: {
          select: {
            id: true,
            quantity: true,
            productType: true,
            buyerServiceFee: true,
          },
        },
      },
    })

    await buyerRepository.rejectOffer({ buyerId: userId, offerId })

    // Send push notification to seller (non-blocking)
    if (offer?.farm?.ownerId) {
      // Get unit label for the product type
      const unit = getUnitFor(offer.order.productType)

      // Format price per unit for notification
      const formattedPricePerUnit = new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        minimumFractionDigits: 0,
      }).format(Number(offer.pricePerUnit))

      this.sendPushNotificationToUser(offer.farm.ownerId, {
        title: "Offer Rejected",
        body: `Your offer of ${formattedPricePerUnit}/${unit} has been rejected by the buyer. OrderId: ${offer.order.id}`,
        url: `/seller/orders/${offer.order.id}/negotiate`,
      }).catch(() => {
        // Already handled in the function, but catch here to be safe
      })
    }

    return { success: true }
  }

  /**
   * Create transport assignment and start ride in a single atomic transaction
   * Buyer side only supports buyer transporting themselves (no third-party drivers, no codes)
   * This ensures atomicity - both operations succeed or both fail
   */
  public async createTransportAssignmentAndStartRide({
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
    // Get order with farm information to find seller ID for push notification
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        farm: {
          select: {
            ownerId: true,
            name: true,
          },
        },
      },
    })

    // Call repository method to create transport assignment and start ride
    const result = await buyerRepository.createTransportAssignmentAndStartRide({
      orderId,
      buyerId: userId,
      driverName,
      driverPhone,
      vehicleNumber,
    })

    // Send push notification to seller (non-blocking)
    if (order?.farm?.ownerId) {
      this.sendPushNotificationToUser(order.farm.ownerId, {
        title: "Buyer On The Way",
        body: `Buyer is on the way to pick up the order. Order ID: ${orderId}`,
        url: `/seller/orders/${orderId}`,
      }).catch(() => {
        // Already handled in the function, but catch here to be safe
      })
    }

    return result
  }

  public async markBuyerArrivedAtFarm({
    userId,
    orderId,
  }: {
    userId: string
    orderId: string
  }) {
    // Get order with farm information to find seller ID for push notification
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        farm: {
          select: {
            ownerId: true,
          },
        },
      },
    })

    // Call repository method to mark buyer as arrived
    const result = await buyerRepository.markBuyerArrivedAtFarmForBuyer(
      orderId,
      userId
    )

    // Send push notification to seller (non-blocking)
    if (order?.farm?.ownerId) {
      this.sendPushNotificationToUser(order.farm.ownerId, {
        title: "Buyer Arrived",
        body: `The buyer has arrived at your farm. Order ID: ${orderId}`,
        url: `/seller/orders/${orderId}`,
      }).catch(() => {
        // Already handled in the function, but catch here to be safe
      })
    }

    return result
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
