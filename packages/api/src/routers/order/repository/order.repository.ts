import { db } from "@package/db"

import type { CreateOrderData } from "./order.repository.types"

class OrderRepository {
  public async createOrder(data: CreateOrderData) {
    return db.order.create({
      data: {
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
}

export const orderRepository = new OrderRepository()
