/* eslint-disable @typescript-eslint/no-unused-vars -- Stub methods: parameters must match interface contract but are unused until implementation */
import type {
  BuyerAnalyticsData,
  GetActivitiesData,
  OrderDetailData,
  RecentOrderData,
} from "./buyer.repository.types"

class BuyerRepository {
  public getBuyerAnalytics(_userId: string): Promise<BuyerAnalyticsData> {
    return Promise.reject(
      new Error("Method not implemented: getBuyerAnalytics")
    )
  }

  public getOrders(_options: {
    buyerId: string
    page?: number
    limit?: number
    orderId?: string
    productType?: string
    dateFilter?: string
    startDate?: string
    endDate?: string
    status?: string
  }): Promise<RecentOrderData[]> {
    return Promise.reject(new Error("Method not implemented: getOrders"))
  }

  public getFilteredOrdersCount(_options: {
    buyerId: string
    orderId?: string
    productType?: string
    dateFilter?: string
    startDate?: string
    endDate?: string
    status?: string
  }): Promise<number> {
    return Promise.reject(
      new Error("Method not implemented: getFilteredOrdersCount")
    )
  }

  public getOrderDetail(
    _userId: string,
    _orderId: string
  ): Promise<OrderDetailData | null> {
    return Promise.reject(new Error("Method not implemented: getOrderDetail"))
  }

  public getActivities(
    _userId: string,
    _page: number,
    _limit: number
  ): Promise<GetActivitiesData> {
    return Promise.reject(new Error("Method not implemented: getActivities"))
  }

  public getNegotiationData(_options: {
    buyerId: string
    orderId: string
  }): Promise<{
    order: {
      id: string
      productType: string
      productSubType: string | null
      quantity: string
      deliveryDate: string
      deliveryTimeSlot: { startTime: string; endTime: string; timezone: string }
      hasOwnVehicle: boolean
      status: string
      weightRangeInKgPerUnit?: string
      eggSize?: string
      eggCategory?: string
    } | null
    bids: unknown[]
  }> {
    return Promise.reject(
      new Error("Method not implemented: getNegotiationData")
    )
  }

  public createCounterOffer(_options: {
    buyerId: string
    bidId: string
    counterPricePerUnit: number
    counterTransportOffer: boolean
  }): Promise<{ bidResponseId: string }> {
    return Promise.reject(
      new Error("Method not implemented: createCounterOffer")
    )
  }

  public acceptBid(_options: {
    buyerId: string
    bidId: string
  }): Promise<void> {
    return Promise.reject(new Error("Method not implemented: acceptBid"))
  }

  public rejectBid(_options: {
    buyerId: string
    bidId: string
  }): Promise<void> {
    return Promise.reject(new Error("Method not implemented: rejectBid"))
  }

  public createTransportAssignment(_options: {
    orderId: string
    buyerId: string
    driverName: string
    driverPhone: string
    vehicleNumber: string
  }): Promise<{
    driverCode: string
    codeGeneratedAt: Date
    codeExpiresAt: Date
  }> {
    return Promise.reject(
      new Error("Method not implemented: createTransportAssignment")
    )
  }

  public regenerateTransportCode(_options: {
    orderId: string
    buyerId: string
  }): Promise<{
    driverCode: string
    codeGeneratedAt: Date
    codeExpiresAt: Date
  }> {
    return Promise.reject(
      new Error("Method not implemented: regenerateTransportCode")
    )
  }

  public startRide(_options: {
    orderId: string
    buyerId: string
  }): Promise<unknown> {
    return Promise.reject(new Error("Method not implemented: startRide"))
  }

  public markBuyerArrivedAtFarmForBuyer(
    _orderId: string,
    _userId: string
  ): Promise<unknown> {
    return Promise.reject(
      new Error("Method not implemented: markBuyerArrivedAtFarmForBuyer")
    )
  }

  public createReview(_options: {
    buyerId: string
    orderId: string
    rating: number
    comment: string | null
  }): Promise<{
    id: string
    orderId: string
    sellerId: string
    rating: number
    comment: string | null
    createdAt: Date
  }> {
    return Promise.reject(new Error("Method not implemented: createReview"))
  }
}

export const buyerRepository = new BuyerRepository()
