import { TRPCError } from "@trpc/server"

import type { CreateOrderArgs } from "./order.service.types"

import { orderRepository } from "../repository/order.repository"

class OrderService {
  public async createOrder(args: CreateOrderArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to create an order.",
        code: "UNAUTHORIZED",
      })
    }

    // Convert hasOwnVehicle from "yes"/"no" to boolean
    const hasOwnVehicle = args.input.hasOwnVehicle === "yes"

    // Create the order
    const order = await orderRepository.createOrder({
      buyerId: args.session.id,
      productType: args.input.productType,
      productSubType: args.input.productSubType,
      quantity: args.input.quantity,
      eggSize: args.input.eggSize,
      eggCategory: args.input.eggCategory,
      weightRangeInKgPerUnit: args.input.weightRangeInKgPerUnit,
      buyerPhone: args.input.buyerPhone,
      deliveryProvince: args.input.deliveryProvince,
      deliveryDistrict: args.input.deliveryDistrict,
      deliveryTehsil: args.input.deliveryTehsil,
      deliveryLocation: args.input.deliveryLocation,
      deliveryDate: args.input.deliveryDate,
      deliveryTimeSlotStart: args.input.deliveryTimeSlotStart,
      deliveryTimeSlotEnd: args.input.deliveryTimeSlotEnd,
      hasOwnVehicle,
    })

    return order
  }
}

export const orderService = new OrderService()
