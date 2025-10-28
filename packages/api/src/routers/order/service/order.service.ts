import { TRPCError } from "@trpc/server"

import type { CancelOrderArgs, CreateOrderArgs } from "./order.service.types"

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

  public async cancelOrder(args: CancelOrderArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to cancel an order.",
        code: "UNAUTHORIZED",
      })
    }

    // Basic authorization: ensure the requester is the order's buyer and status allows cancellation
    // Rely on DB constraints and additional checks inside repository for sanity
    const order = await orderRepository.cancelOrder({
      orderId: args.input.orderId,
      cancelledById: args.session.id,
      reasonCategory: args.input.reason,
      additionalContext: args.input.additionalContext,
      isAutomatic: false,
    })

    return order
  }
}

export const orderService = new OrderService()
