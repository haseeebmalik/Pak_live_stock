import { ordersPaginationInput } from "./service/adminOrders.input"
import { adminOrdersService } from "./service/adminOrders.service"
import { adminProcedure, createTRPCRouter } from "../../../../trpc"

export const adminOrdersRouter = createTRPCRouter({
  list: adminProcedure.input(ordersPaginationInput).query(({ input }) => {
    return adminOrdersService.getOrders({ input })
  }),
})
