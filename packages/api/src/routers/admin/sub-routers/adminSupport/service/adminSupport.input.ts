import { z } from "zod"

export const supportTicketsPaginationInput = z.object({
  page: z.number().int().min(1),
  limit: z
    .number()
    .int()
    .positive()
    .refine((val) => [10, 20, 30, 40, 50, 100].includes(val), {
      message: "Invalid limit. Allowed values are: 10, 20, 30, 40, 50, 100",
    }),
  status: z
    .enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED", "ESCALATED"])
    .optional(),
  category: z
    .enum(["GENERAL", "TECHNICAL", "PAYMENTS", "PARTNERSHIP"])
    .optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  search: z.string().max(200).optional(),
})

export type SupportTicketsPaginationInput = z.infer<
  typeof supportTicketsPaginationInput
>

export const supportTicketIdInput = z.object({
  ticketId: z.string().min(1),
})

export type SupportTicketIdInput = z.infer<typeof supportTicketIdInput>

export const assignTicketInput = z.object({
  ticketId: z.string().min(1),
  assignedToId: z.string().min(1),
})

export type AssignTicketInput = z.infer<typeof assignTicketInput>

export const updateTicketStatusInput = z.object({
  ticketId: z.string().min(1),
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED", "ESCALATED"]),
})

export type UpdateTicketStatusInput = z.infer<typeof updateTicketStatusInput>
