import { TRPCError } from "@trpc/server"

import type {
  AssignOrderReportArgs,
  GetOrderReportByIdArgs,
  GetOrderReportsArgs,
  UpdateOrderReportStatusArgs,
} from "./adminOrderReports.service.types"

import { adminOrderReportsRepository } from "../repository/adminOrderReports.repository"

class AdminOrderReportsService {
  public async getOrderReports(args: GetOrderReportsArgs) {
    const allowedLimits = [10, 20, 30, 40, 50, 100]
    const { limit, page } = args.input

    if (!allowedLimits.includes(limit)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid limit." })
    }

    if (page < 1) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid page." })
    }

    const { reports, totalCount } =
      await adminOrderReportsRepository.getOrderReports(args.input)

    const totalPages = Math.max(1, Math.ceil(totalCount / limit))
    const hasMore = page < totalPages

    if (page > totalPages && totalPages !== 0) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Invalid page. You can't go beyond the last page.",
      })
    }

    const pagination = { totalPages, hasMore, currentPage: page, limit }

    return { reports, pagination, totalCount }
  }

  public async getOrderReportById(args: GetOrderReportByIdArgs) {
    const report = await adminOrderReportsRepository.getOrderReportById(
      args.input.reportId
    )

    if (!report) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Order report not found.",
      })
    }

    return report
  }

  public async assignOrderReport(args: AssignOrderReportArgs) {
    const report = await adminOrderReportsRepository.getOrderReportById(
      args.input.reportId
    )

    if (!report) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Order report not found.",
      })
    }

    return adminOrderReportsRepository.assignOrderReport(
      args.input.reportId,
      args.input.assignedToId
    )
  }

  public async updateOrderReportStatus(args: UpdateOrderReportStatusArgs) {
    const report = await adminOrderReportsRepository.getOrderReportById(
      args.input.reportId
    )

    if (!report) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Order report not found.",
      })
    }

    return adminOrderReportsRepository.updateOrderReportStatus(
      args.input.reportId,
      args.input.status,
      args.changedById
    )
  }
}

export const adminOrderReportsService = new AdminOrderReportsService()
