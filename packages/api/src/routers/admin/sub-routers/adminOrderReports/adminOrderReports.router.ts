import {
  assignOrderReportInput,
  orderReportIdInput,
  orderReportsPaginationInput,
  updateOrderReportStatusInput,
} from "./service/adminOrderReports.input"
import { adminOrderReportsService } from "./service/adminOrderReports.service"
import { adminProcedure, createTRPCRouter } from "../../../../trpc"

export const adminOrderReportsRouter = createTRPCRouter({
  list: adminProcedure.input(orderReportsPaginationInput).query(({ input }) => {
    return adminOrderReportsService.getOrderReports({ input })
  }),
  getById: adminProcedure.input(orderReportIdInput).query(({ input }) => {
    return adminOrderReportsService.getOrderReportById({ input })
  }),
  assign: adminProcedure.input(assignOrderReportInput).mutation(({ input }) => {
    return adminOrderReportsService.assignOrderReport({ input })
  }),
  updateStatus: adminProcedure
    .input(updateOrderReportStatusInput)
    .mutation(({ input, ctx }) => {
      return adminOrderReportsService.updateOrderReportStatus({
        input,
        changedById: ctx.session.user.id,
      })
    }),
})
