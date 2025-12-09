import { z } from "zod"

export const orderReportsPaginationInput = z.object({
  page: z.number().int().min(1),
  limit: z
    .number()
    .int()
    .positive()
    .refine((val) => [10, 20, 30, 40, 50, 100].includes(val), {
      message: "Invalid limit. Allowed values are: 10, 20, 30, 40, 50, 100",
    }),
  userEmail: z.string().max(200).optional(),
  orderId: z.string().max(200).optional(),
  status: z
    .enum([
      "OPEN",
      "ACKNOWLEDGED",
      "UNDER_REVIEW",
      "PENDING_INFO",
      "ESCALATED",
      "RESOLVED",
      "CLOSED",
      "REJECTED",
      "REOPENED",
      "ON_HOLD",
    ])
    .optional(),
  category: z
    .enum([
      "QUALITY_ISSUE",
      "DELIVERY_ISSUE",
      "QUANTITY_ISSUE",
      "PRICING_DISPUTE",
      "COMMUNICATION",
      "UNPROFESSIONAL",
      "FRAUD_CONCERN",
      "POLICY_VIOLATION",
      "PAYMENT_ISSUE",
      "FALSE_CLAIMS",
      "HARASSMENT",
      "NON_DELIVERY",
      "MISREPRESENTATION",
      "CONTRACT_BREACH",
      "OTHER",
    ])
    .optional(),
  reportType: z
    .enum(["BUYER_REPORTS_SELLER", "SELLER_REPORTS_BUYER", "MUTUAL_DISPUTE"])
    .optional(),
})

export type OrderReportsPaginationInput = z.infer<
  typeof orderReportsPaginationInput
>

export const orderReportIdInput = z.object({
  reportId: z.string().min(1),
})

export type OrderReportIdInput = z.infer<typeof orderReportIdInput>

export const assignOrderReportInput = z.object({
  reportId: z.string().min(1),
  assignedToId: z.string().min(1),
})

export type AssignOrderReportInput = z.infer<typeof assignOrderReportInput>

export const updateOrderReportStatusInput = z.object({
  reportId: z.string().min(1),
  status: z.enum([
    "OPEN",
    "ACKNOWLEDGED",
    "UNDER_REVIEW",
    "PENDING_INFO",
    "ESCALATED",
    "RESOLVED",
    "CLOSED",
    "REJECTED",
    "REOPENED",
    "ON_HOLD",
  ]),
})

export type UpdateOrderReportStatusInput = z.infer<
  typeof updateOrderReportStatusInput
>
