import type {
  AcceptRejectBidArgs,
  AcceptRejectBidResponse,
  BuyerAnalytics,
  GetActivitiesArgs,
  GetActivitiesResponse,
  GetAllOrdersArgs,
  GetAllOrdersResponse,
  GetBuyerAnalyticsArgs,
  GetNegotiationDataArgs,
  GetOrderDetailArgs,
  GetOrderTimelineArgs,
  GetRecentOrdersArgs,
  NegotiationData,
  OrderDetail,
  OrderTimeline,
  RecentOrder,
  SendCounterOfferArgs,
  SendCounterOfferResponse,
} from "./buyer.service.types"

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
      completedContracts: analyticsData.completedContracts,
    }
  }

  public async getRecentOrders({ userId }: GetRecentOrdersArgs): Promise<{
    orders: RecentOrder[]
    totalCount: number
  }> {
    // Get recent orders data and total count from repository
    const [ordersData, totalCount] = await Promise.all([
      buyerRepository.getRecentOrders(userId),
      buyerRepository.getTotalOrdersCount(userId),
    ])

    // Transform the data for API response (only fields used in UI)
    const orders = ordersData.map((order) => ({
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
      // Transport info (only if available)
      driverName: order.driverName,
      driverPhone: order.driverPhone,
      vehicleNumber: order.vehicleNumber,
      // Optional fields for status calculation
      autoConfirmAtIso: order.autoConfirmAt,
      // Bid information for UI calculations
      activeBidsCount: order.activeBidsCount,
      // Cancellation information for UI logic
      cancellationReason: order.cancellationReason,
      cancelledBy: order.cancelledBy,
      // Delivery address information
      deliveryLocation: order.deliveryLocation,
      deliveryProvince: order.deliveryProvince,
      deliveryDistrict: order.deliveryDistrict,
      deliveryTehsil: order.deliveryTehsil,
    }))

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

      // Bid information
      activeBidsCount: orderData.activeBidsCount,

      // Contract information
      contractId: orderData.contractId,
      contractOrderSeq: orderData.contractOrderSeq,
    }
  }

  public async getAllOrders({
    userId,
    page = 1,
    limit = 10,
    status,
    search,
    farmFilter,
    dateFilter,
    startDate,
    endDate,
  }: GetAllOrdersArgs): Promise<GetAllOrdersResponse> {
    // Get all orders data from repository
    const ordersData = await buyerRepository.getAllOrders({
      buyerId: userId,
      page,
      limit,
      status,
      search,
      farmFilter,
      dateFilter,
      startDate,
      endDate,
    })

    // Transform the data for API response (only fields used in UI)
    const orders: RecentOrder[] = ordersData.orders.map((order) => ({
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
      // Transport info (only if available)
      driverName: order.driverName,
      driverPhone: order.driverPhone,
      vehicleNumber: order.vehicleNumber,
      // Optional fields for status calculation
      autoConfirmAtIso: order.autoConfirmAt,
      // Bid information for UI calculations
      activeBidsCount: order.activeBidsCount,
      // Cancellation information for UI logic
      cancellationReason: order.cancellationReason,
      cancelledBy: order.cancelledBy,
      // Delivery address information
      deliveryLocation: order.deliveryLocation,
      deliveryProvince: order.deliveryProvince,
      deliveryDistrict: order.deliveryDistrict,
      deliveryTehsil: order.deliveryTehsil,
    }))

    const totalPages = Math.ceil(ordersData.totalCount / limit)
    const hasNextPage = page < totalPages
    const hasPreviousPage = page > 1

    return {
      orders,
      totalCount: ordersData.totalCount,
      currentPage: page,
      totalPages,
      hasNextPage,
      hasPreviousPage,
    }
  }

  public async getOrderTimeline({
    userId,
    orderId,
  }: GetOrderTimelineArgs): Promise<OrderTimeline | null> {
    // Get order timeline data from repository
    const timelineData = await buyerRepository.getOrderTimeline(userId, orderId)

    if (!timelineData) {
      return null
    }

    // Transform the data for API response
    return {
      orderId: timelineData.orderId,
      status: timelineData.status,
      isRecurringOrder: timelineData.isRecurringOrder,
      driverName: timelineData.driverName,
      driverPhone: timelineData.driverPhone,
      vehicleNumber: timelineData.vehicleNumber,
      timeline: {
        placedAt: timelineData.timeline.placedAt.toISOString(),
        confirmedAt: timelineData.timeline.confirmedAt?.toISOString(),
        dispatchedAt: timelineData.timeline.dispatchedAt?.toISOString(),
        arrivedAt: timelineData.timeline.arrivedAt?.toISOString(),
        deliveredAt: timelineData.timeline.deliveredAt?.toISOString(),
        cancelledAt: timelineData.timeline.cancelledAt?.toISOString(),
        scheduledFor: timelineData.timeline.scheduledFor?.toISOString(),
        scheduledWindow: timelineData.timeline.scheduledWindow,
        pendingAt: timelineData.timeline.pendingAt?.toISOString(),
      },
      cancellationReason: timelineData.cancellationReason,
      cancelledBy: timelineData.cancelledBy,
      cancelledAtStage: timelineData.cancelledAtStage,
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
            productType: data.order.productType,
            productSubType: data.order.productSubType,
            quantity: data.order.quantity,
            deliveryDate: data.order.deliveryDate,
            deliveryTimeSlot: data.order.deliveryTimeSlot,
            hasOwnVehicle: data.order.hasOwnVehicle,
            weightRangeInKgPerUnit: data.order.weightRangeInKgPerUnit,
            eggSize: data.order.eggSize,
            eggCategory: data.order.eggCategory,
          }
        : null,
      bids: data.bids,
    }
  }

  public async sendCounterOffer({
    userId,
    bidId,
    counterPricePerUnit,
    counterTransportOffer,
  }: SendCounterOfferArgs): Promise<SendCounterOfferResponse> {
    const result = await buyerRepository.createCounterOffer({
      buyerId: userId,
      bidId,
      counterPricePerUnit,
      counterTransportOffer,
    })
    return result
  }

  public async acceptBid({
    userId,
    bidId,
  }: AcceptRejectBidArgs): Promise<AcceptRejectBidResponse> {
    await buyerRepository.acceptBid({ buyerId: userId, bidId })
    return { success: true }
  }

  public async rejectBid({
    userId,
    bidId,
  }: AcceptRejectBidArgs): Promise<AcceptRejectBidResponse> {
    await buyerRepository.rejectBid({ buyerId: userId, bidId })
    return { success: true }
  }
}

export const buyerService = new BuyerService()
