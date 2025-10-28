import { ActivitySubjectType, ActivityType, db, OrderStatus } from "@package/db"

import type { CancelOrderData, CreateOrderData } from "./order.repository.types"

class OrderRepository {
  public async createOrder(data: CreateOrderData) {
    // Generate custom order ID with ORD_ prefix
    const orderId = `ORD_${Math.random().toString(36).substring(2, 15)}`

    return db.order.create({
      data: {
        id: orderId,
        buyerId: data.buyerId,
        productType: data.productType,
        productSubType: data.productSubType,
        quantity: data.quantity,
        eggSize: data.eggSize,
        eggCategory: data.eggCategory,
        weightRangeInKgPerUnit: data.weightRangeInKgPerUnit,
        buyerPhone: data.buyerPhone,
        deliveryProvince: data.deliveryProvince,
        deliveryDistrict: data.deliveryDistrict,
        deliveryTehsil: data.deliveryTehsil,
        deliveryLocation: data.deliveryLocation,
        deliveryDate: data.deliveryDate,
        deliveryTimeSlotStart: data.deliveryTimeSlotStart,
        deliveryTimeSlotEnd: data.deliveryTimeSlotEnd,
        hasOwnVehicle: data.hasOwnVehicle,
        // Set expiration to 24 hours from now
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
            phone: true,
            countryCode: true,
          },
        },
      },
    })
  }

  public async cancelOrder(data: CancelOrderData) {
    const result = await db.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: data.orderId },
        data: { status: OrderStatus.ORDER_CANCELLED },
      })

      await tx.orderCancellation.create({
        data: {
          orderId: data.orderId,
          cancelledByID: data.cancelledById,
          reasonCategory: data.additionalContext
            ? `${data.reasonCategory}: ${data.additionalContext}`
            : data.reasonCategory,
          isAutomatic: Boolean(data.isAutomatic),
        },
      })

      await tx.activity.create({
        data: {
          subjectType: ActivitySubjectType.ORDER,
          orderId: data.orderId,
          performedById: data.cancelledById,
          activityType: ActivityType.ORDER_CANCELLED,
          description: `Order cancelled: ${
            data.additionalContext
              ? `${data.reasonCategory}: ${data.additionalContext}`
              : data.reasonCategory
          }`,
        },
      })

      return order
    })

    return result
  }
}

export const orderRepository = new OrderRepository()
