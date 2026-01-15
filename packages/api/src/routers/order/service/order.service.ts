import { areOrdersOpen } from "@package/utils"
import { TRPCError } from "@trpc/server"

import type {
  CancelOrderArgs,
  CreateOrderArgs,
  CreateReportArgs,
  CreateReportResponse,
} from "./order.service.types"

import { convertTo12HourFormat } from "../../../utils/time-formatter"
import { orderRepository } from "../repository/order.repository"

class OrderService {
  public async createOrder(args: CreateOrderArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to create an order.",
        code: "UNAUTHORIZED",
      })
    }

    // Global business rule: orders can only be created from ORDERS_OPEN_FROM onwards
    // In non-production environments, this check is bypassed via `areOrdersOpen`
    const now = new Date()
    if (!areOrdersOpen(now)) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message:
          "Order placement will open on 20 January 2026. Please come back then to place your first order.",
      })
    }

    // Convert hasOwnVehicle from "yes"/"no" to boolean
    const hasOwnVehicle = args.input.hasOwnVehicle === "yes"

    // Convert time slots from 24-hour format to 12-hour format with AM/PM
    const deliveryTimeSlotStart = convertTo12HourFormat(
      args.input.deliveryTimeSlotStart
    )
    const deliveryTimeSlotEnd = convertTo12HourFormat(
      args.input.deliveryTimeSlotEnd
    )

    // Normalize delivery date to midnight UTC to prevent timezone shift issues
    // This ensures the selected calendar date is preserved regardless of user's timezone
    // Use UTC methods to ensure consistency regardless of server timezone
    const deliveryDate = new Date(args.input.deliveryDate)
    const normalizedDeliveryDate = new Date(
      Date.UTC(
        deliveryDate.getUTCFullYear(),
        deliveryDate.getUTCMonth(),
        deliveryDate.getUTCDate(),
        0,
        0,
        0,
        0
      )
    )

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
      deliveryDate: normalizedDeliveryDate,
      deliveryTimeSlotStart,
      deliveryTimeSlotEnd,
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

  // Order Report methods
  public async createReport({
    userId,
    orderId,
    reportType,
    category,
    reason,
    additionalInfo,
  }: CreateReportArgs): Promise<CreateReportResponse> {
    // First, verify the order exists and get the other party's ID
    const order = await orderRepository.findOrderWithFarm(orderId)

    if (!order) {
      throw new Error("Order not found")
    }

    // Determine the reported against user based on report type
    let reportedAgainstId: string
    if (reportType === "BUYER_REPORTS_SELLER") {
      if (!order.farm?.ownerId) {
        throw new Error("Seller information not available for this order")
      }
      reportedAgainstId = order.farm.ownerId
    } else if (reportType === "SELLER_REPORTS_BUYER") {
      reportedAgainstId = order.buyerId
    } else {
      throw new Error("Invalid report type")
    }

    // Check if user already reported this order against this user
    const existingReport = await orderRepository.findOrderReportByOrderAndUsers(
      orderId,
      userId,
      reportedAgainstId
    )

    if (existingReport) {
      throw new Error("You have already reported this order")
    }

    // Create the report
    const report = await orderRepository.createOrderReport({
      orderId,
      reportedById: userId,
      reportedAgainstId,
      reportType,
      category,
      reason,
      additionalInfo,
      status: "OPEN",
    })

    return {
      id: report.id,
      orderId: report.orderId,
      reportType: report.reportType,
      category: report.category,
      reason: report.reason,
      additionalInfo: report.additionalInfo ?? undefined,
      status: report.status,
      createdAt: report.createdAt.toISOString(),
      order: report.order,
      reportedBy: report.reportedBy,
      reportedAgainst: report.reportedAgainst,
    }
  }
}

export const orderService = new OrderService()
