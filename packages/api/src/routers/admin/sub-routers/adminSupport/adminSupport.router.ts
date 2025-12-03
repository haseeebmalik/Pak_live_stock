import {
  assignTicketInput,
  supportTicketIdInput,
  supportTicketsPaginationInput,
  updateTicketStatusInput,
} from "./service/adminSupport.input"
import { adminSupportService } from "./service/adminSupport.service"
import { adminProcedure, createTRPCRouter } from "../../../../trpc"

export const adminSupportRouter = createTRPCRouter({
  list: adminProcedure
    .input(supportTicketsPaginationInput)
    .query(({ input }) => {
      return adminSupportService.getSupportTickets({ input })
    }),
  getById: adminProcedure.input(supportTicketIdInput).query(({ input }) => {
    return adminSupportService.getSupportTicketById({ input })
  }),
  assign: adminProcedure.input(assignTicketInput).mutation(({ input }) => {
    return adminSupportService.assignTicket({ input })
  }),
  updateStatus: adminProcedure
    .input(updateTicketStatusInput)
    .mutation(({ input }) => {
      return adminSupportService.updateTicketStatus({ input })
    }),
})
