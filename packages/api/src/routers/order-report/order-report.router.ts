import { ReportCategory, ReportType } from "@package/db"
import { z } from "zod"

import { createTRPCRouter, protectedProcedure } from "../../trpc"
import { reportService } from "./service/order-report.service"

export const reportRouter = createTRPCRouter({
  // Create a new report
  createReport: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
        reportType: z.nativeEnum(ReportType),
        category: z.nativeEnum(ReportCategory),
        reason: z.string().min(1).max(1000),
        additionalInfo: z.string().max(1000).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return reportService.createReport({
        userId: ctx.session.user.id,
        orderId: input.orderId,
        reportType: input.reportType,
        category: input.category,
        reason: input.reason,
        additionalInfo: input.additionalInfo,
      })
    }),
})
