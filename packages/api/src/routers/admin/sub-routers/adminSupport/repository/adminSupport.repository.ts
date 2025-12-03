import { db } from "@package/db"

import type { GetSupportTicketsData } from "./adminSupport.repository.types"
import type { Prisma } from "@package/db"

class AdminSupportRepository {
  public async getSupportTickets(data: GetSupportTicketsData) {
    const { page, limit, status, category, priority, search } = data

    const where: Prisma.CustomerSupportWhereInput = {}
    const andConditions: Prisma.CustomerSupportWhereInput[] = []

    if (status) {
      andConditions.push({ status })
    }

    if (category) {
      andConditions.push({ category })
    }

    if (priority) {
      andConditions.push({ priority })
    }

    if (search && search.trim().length > 0) {
      const query = search.trim()
      // Use OR to search in both email and phone fields
      // Prisma's contains on nullable fields will automatically exclude null values
      andConditions.push({
        OR: [
          { email: { contains: query, mode: "insensitive" } },
          { phone: { contains: query, mode: "insensitive" } },
        ],
      })
    }

    if (andConditions.length > 0) {
      where.AND = andConditions
    }

    const [tickets, totalCount] = await Promise.all([
      db.customerSupport.findMany({
        where,
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.customerSupport.count({ where }),
    ])

    return { tickets, totalCount }
  }

  public async getSupportTicketById(ticketId: string) {
    const ticket = await db.customerSupport.findUnique({
      where: { id: ticketId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        responses: {
          include: {
            responder: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    })

    return ticket
  }

  public async assignTicket(ticketId: string, assignedToId: string) {
    return db.customerSupport.update({
      where: { id: ticketId },
      data: {
        assignedToId,
        assignedAt: new Date(),
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })
  }

  public async updateTicketStatus(
    ticketId: string,
    status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED" | "ESCALATED"
  ) {
    const updateData: Prisma.CustomerSupportUpdateInput = {
      status,
      statusUpdatedAt: new Date(),
    }

    // Set resolvedAt when status is RESOLVED
    if (status === "RESOLVED") {
      updateData.resolvedAt = new Date()
    } else if (status === "CLOSED" && !updateData.resolvedAt) {
      // Set resolvedAt when closing if not already set
      updateData.resolvedAt = new Date()
    }

    return db.customerSupport.update({
      where: { id: ticketId },
      data: updateData,
    })
  }
}

export const adminSupportRepository = new AdminSupportRepository()
