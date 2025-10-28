import { ReportStatus, ReportType } from "@package/db"

import type {
  CreateReportArgs,
  CreateReportResponse,
} from "./order-report.service.types"

import { orderReportRepository } from "../repository/order-report.repository"

export class ReportService {
  /**
   * Create a new report
   */
  public async createReport({
    userId,
    orderId,
    reportType,
    category,
    reason,
    additionalInfo,
  }: CreateReportArgs): Promise<CreateReportResponse> {
    // First, verify the order exists and get the other party's ID
    const order = await orderReportRepository.findOrderWithFarm(orderId)

    if (!order) {
      throw new Error("Order not found")
    }

    // Determine the reported against user based on report type
    let reportedAgainstId: string
    if (reportType === ReportType.BUYER_REPORTS_SELLER) {
      if (!order.farm?.ownerId) {
        throw new Error("Seller information not available for this order")
      }
      reportedAgainstId = order.farm.ownerId
    } else if (reportType === ReportType.SELLER_REPORTS_BUYER) {
      reportedAgainstId = order.buyerId
    } else {
      throw new Error("Invalid report type")
    }

    // Check if user already reported this order against this user
    const existingReport =
      await orderReportRepository.findUniqueByOrderAndUsers(
        orderId,
        userId,
        reportedAgainstId
      )

    if (existingReport) {
      throw new Error("You have already reported this order")
    }

    // Create the report
    const report = await orderReportRepository.create({
      orderId,
      reportedById: userId,
      reportedAgainstId,
      reportType,
      category,
      reason,
      additionalInfo,
      status: ReportStatus.OPEN,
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

export const reportService = new ReportService()
