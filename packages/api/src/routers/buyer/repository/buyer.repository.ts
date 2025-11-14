/* eslint-disable @typescript-eslint/no-unused-vars -- Stub methods: parameters must match interface contract but are unused until implementation */
import { ActivitySubjectType, ActivityType, db, OrderStatus } from "@package/db"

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

  public async markBuyerArrivedAtFarmForBuyer(
    orderId: string,
    userId: string
  ): Promise<{ success: true; orderId: string }> {
    // Find order and verify buyer owns it
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        transportAssignment: {
          select: {
            driverName: true,
            driverPhone: true,
            vehicleNumber: true,
          },
        },
      },
    })

    if (!order) {
      throw new Error("Order not found")
    }

    // Verify buyer owns the order
    if (order.buyerId !== userId) {
      throw new Error(
        "You do not have permission to mark this order as arrived"
      )
    }

    // Only allow for orders with own vehicle (buyer transporting themselves)
    if (!order.hasOwnVehicle) {
      throw new Error(
        "Cannot mark as arrived. This feature is only available for orders where buyer provides their own vehicle."
      )
    }

    // Validate order status - must be BUYER_ON_WAY
    // Buyer transporting themselves: status becomes BUYER_ON_WAY after startRide
    if (order.status !== OrderStatus.BUYER_ON_WAY) {
      throw new Error(
        "Cannot mark as arrived. Order status must be BUYER_ON_WAY. Please start the ride first."
      )
    }

    // Use transaction to ensure atomicity
    return await db.$transaction(
      async (tx) => {
        // Check if BUYER_ARRIVED activity already exists to prevent duplicates
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.BUYER_ARRIVED,
          },
        })

        if (existingActivity) {
          // Already marked as arrived, return success
          return { success: true, orderId: order.id }
        }

        // Update order status to BUYER_ARRIVED
        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.BUYER_ARRIVED },
        })

        // Create activity - buyer transporting themselves
        await tx.activity.create({
          data: {
            orderId: order.id,
            activityType: ActivityType.BUYER_ARRIVED,
            subjectType: ActivitySubjectType.ORDER,
            description: "Buyer has arrived at the farm",
            performedById: userId,
          },
        })

        return { success: true, orderId: order.id }
      },
      {
        maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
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

  public async verifyTransportCode(
    code: string,
    deviceFingerprint: string
  ): Promise<
    | {
        orderId: string
        status: string
        hasOwnVehicle: boolean
        farmInfo: {
          name: string
          location: string
          province: string
          district: string
          tehsil: string
          ownerName: string
          ownerPhone: string
          ownerCountryCode: string
        } | null
        buyerPhone: string
        buyerCountryCode: string
        productType: string
        productSubType: string | null
        weightRangeInKgPerUnit: string | null
        quantity: string
        deliveryLocation: string | null
        deliveryProvince: string
        deliveryDistrict: string
        deliveryTehsil: string
      }
    | {
        status: "ORDER_DELIVERED"
        hasOwnVehicle: boolean
      }
  > {
    if (!deviceFingerprint) {
      throw new Error("Device fingerprint is required")
    }

    // Find transport assignment by code
    const transportAssignment = await db.transportAssignment.findUnique({
      where: { driverCode: code },
      include: {
        order: {
          include: {
            farm: {
              include: {
                owner: {
                  select: {
                    id: true,
                    name: true,
                    phone: true,
                    countryCode: true,
                  },
                },
              },
            },
            buyer: {
              select: {
                phone: true,
                countryCode: true,
              },
            },
          },
        },
      },
    })

    if (!transportAssignment) {
      throw new Error("Invalid code")
    }

    const order = transportAssignment.order

    // If order is delivered, return minimal response
    if (order.status === OrderStatus.ORDER_DELIVERED) {
      return {
        status: "ORDER_DELIVERED",
        hasOwnVehicle: order.hasOwnVehicle,
      }
    }

    // Check if code is already verified
    if (transportAssignment.isCodeVerified) {
      // Verify device fingerprint matches
      if (transportAssignment.deviceFingerprint !== deviceFingerprint) {
        throw new Error(
          "Code has already been verified on a different device. Please use the same device where the code was originally verified."
        )
      }
      // Return order details without re-verification
    } else {
      // Initial verification - use transaction to ensure atomicity
      // Check if code is expired
      if (
        transportAssignment.codeExpiresAt &&
        transportAssignment.codeExpiresAt < new Date()
      ) {
        throw new Error("Code has expired")
      }

      // Use transaction to ensure atomicity of verification and status updates
      await db.$transaction(
        async (tx) => {
          // Update transport assignment with verification
          await tx.transportAssignment.update({
            where: { id: transportAssignment.id },
            data: {
              isCodeVerified: true,
              codeVerifiedAt: new Date(),
              deviceFingerprint,
            },
          })

          // If order is ORDER_CONFIRMED and hasOwnVehicle, update to BUYER_ON_WAY
          if (
            order.status === OrderStatus.ORDER_CONFIRMED &&
            order.hasOwnVehicle
          ) {
            // Check if BUYER_ON_WAY activity already exists to prevent duplicates
            const existingActivity = await tx.activity.findFirst({
              where: {
                orderId: order.id,
                activityType: ActivityType.BUYER_ON_WAY,
              },
            })

            if (!existingActivity) {
              // Update order status
              await tx.order.update({
                where: { id: order.id },
                data: { status: OrderStatus.BUYER_ON_WAY },
              })

              // Create activity
              await tx.activity.create({
                data: {
                  orderId: order.id,
                  activityType: ActivityType.BUYER_ON_WAY,
                  subjectType: ActivitySubjectType.ORDER,
                  description: "Buyer is on the way to pick up the order",
                  performedById: order.buyerId,
                },
              })
            }
          }
        },
        {
          maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
          timeout: 30000, // Maximum time the transaction can run (30 seconds)
        }
      )

      // Refresh order data after transaction to get updated status
      const updatedOrder = await db.order.findUnique({
        where: { id: order.id },
        select: { status: true },
      })
      if (updatedOrder) {
        order.status = updatedOrder.status
      }
    }

    // Return order details
    return {
      orderId: order.id,
      status: order.status as string,
      hasOwnVehicle: order.hasOwnVehicle,
      farmInfo: order.farm
        ? {
            name: order.farm.name,
            location: order.farm.location || "",
            province: order.farm.province,
            district: order.farm.district,
            tehsil: order.farm.tehsil,
            ownerName: order.farm.owner.name || "",
            ownerPhone: order.farm.owner.phone || "",
            ownerCountryCode: order.farm.owner.countryCode || "+92",
          }
        : null,
      buyerPhone: order.buyer.phone || "",
      buyerCountryCode: order.buyer.countryCode || "+92",
      productType: order.productType,
      productSubType: order.productSubType,
      weightRangeInKgPerUnit: order.weightRangeInKgPerUnit,
      quantity: order.quantity,
      deliveryLocation: order.deliveryLocation,
      deliveryProvince: order.deliveryProvince,
      deliveryDistrict: order.deliveryDistrict,
      deliveryTehsil: order.deliveryTehsil,
    }
  }

  public async markBuyerArrivedAtFarm(
    code: string,
    deviceFingerprint: string
  ): Promise<{ success: true; orderId: string }> {
    if (!deviceFingerprint) {
      throw new Error("Device fingerprint is required")
    }

    // Find transport assignment by code
    const transportAssignment = await db.transportAssignment.findUnique({
      where: { driverCode: code },
      include: {
        order: true,
      },
    })

    if (!transportAssignment) {
      throw new Error("Invalid code")
    }

    // Verify code has been verified
    if (!transportAssignment.isCodeVerified) {
      throw new Error("Code has not been verified yet")
    }

    // Verify device fingerprint matches
    if (transportAssignment.deviceFingerprint !== deviceFingerprint) {
      throw new Error(
        "Code was verified on a different device. Please use the same device where the code was originally verified."
      )
    }

    const order = transportAssignment.order

    // Only allow marking as arrived for orders with own vehicle
    // This method is ONLY for third party drivers (uses code verification)
    // For buyer transporting themselves, use markBuyerArrivedAtFarmForBuyer (no code)
    if (!order.hasOwnVehicle) {
      throw new Error(
        "Cannot mark as arrived. This feature is only available for orders where buyer provides their own vehicle."
      )
    }

    // Validate order status - must be BUYER_ON_WAY
    // Third party driver: status becomes BUYER_ON_WAY after code verification (if order was ORDER_CONFIRMED)
    if (order.status !== OrderStatus.BUYER_ON_WAY) {
      throw new Error(
        "Cannot mark as arrived. Order status must be BUYER_ON_WAY. The code must be verified first."
      )
    }

    // Use transaction to ensure atomicity
    return await db.$transaction(
      async (tx) => {
        // Check if BUYER_ARRIVED activity already exists to prevent duplicates
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.BUYER_ARRIVED,
          },
        })

        if (existingActivity) {
          // Already marked as arrived, return success
          return { success: true, orderId: order.id }
        }

        // Update order status to BUYER_ARRIVED
        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.BUYER_ARRIVED },
        })

        // This is a third party driver (code-based verification means it's not the buyer themselves)
        // Create activity with driver name if available
        const driverName = transportAssignment.driverName
        const activityDescription = driverName
          ? `Driver (${driverName}) has arrived at the farm`
          : "Driver has arrived at the farm"

        await tx.activity.create({
          data: {
            orderId: order.id,
            activityType: ActivityType.BUYER_ARRIVED,
            subjectType: ActivitySubjectType.ORDER,
            description: activityDescription,
            performedById: order.buyerId,
          },
        })

        return { success: true, orderId: order.id }
      },
      {
        maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
    )
  }
}

export const buyerRepository = new BuyerRepository()
