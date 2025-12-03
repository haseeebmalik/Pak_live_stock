import { TRPCError } from "@trpc/server"

import type {
  AssignTicketArgs,
  GetSupportTicketByIdArgs,
  GetSupportTicketsArgs,
  UpdateTicketStatusArgs,
} from "./adminSupport.service.types"

import { adminSupportRepository } from "../repository/adminSupport.repository"

class AdminSupportService {
  public async getSupportTickets(args: GetSupportTicketsArgs) {
    const allowedLimits = [10, 20, 30, 40, 50, 100]
    const { limit, page } = args.input

    if (!allowedLimits.includes(limit)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid limit." })
    }

    if (page < 1) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid page." })
    }

    const { tickets, totalCount } =
      await adminSupportRepository.getSupportTickets(args.input)

    const totalPages = Math.max(1, Math.ceil(totalCount / limit))
    const hasMore = page < totalPages

    if (page > totalPages && totalPages !== 0) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Invalid page. You can't go beyond the last page.",
      })
    }

    const pagination = { totalPages, hasMore, currentPage: page, limit }

    return { tickets, pagination, totalCount }
  }

  public async getSupportTicketById(args: GetSupportTicketByIdArgs) {
    const ticket = await adminSupportRepository.getSupportTicketById(
      args.input.ticketId
    )

    if (!ticket) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Support ticket not found.",
      })
    }

    return ticket
  }

  public async assignTicket(args: AssignTicketArgs) {
    const ticket = await adminSupportRepository.getSupportTicketById(
      args.input.ticketId
    )

    if (!ticket) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Support ticket not found.",
      })
    }

    return adminSupportRepository.assignTicket(
      args.input.ticketId,
      args.input.assignedToId
    )
  }

  public async updateTicketStatus(args: UpdateTicketStatusArgs) {
    const ticket = await adminSupportRepository.getSupportTicketById(
      args.input.ticketId
    )

    if (!ticket) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Support ticket not found.",
      })
    }

    return adminSupportRepository.updateTicketStatus(
      args.input.ticketId,
      args.input.status
    )
  }
}

export const adminSupportService = new AdminSupportService()
