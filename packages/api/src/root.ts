import { adminRouter } from "./routers/admin/admin.router"
import { buyerRouter } from "./routers/buyer/buyer.router"
import { contractRouter } from "./routers/contract/contract.router"
import { farmRouter } from "./routers/farm/farm.router"
import { orderRouter } from "./routers/order/order.router"
import { reportRouter } from "./routers/order-report/order-report.router"
import { paymentsRouter } from "./routers/payments/payments.router"
import { userRouter } from "./routers/user/user.router"
import { createTRPCRouter } from "./trpc"

export const appRouter = createTRPCRouter({
  user: userRouter,
  admin: adminRouter,
  payments: paymentsRouter,
  order: orderRouter,
  contract: contractRouter,
  farm: farmRouter,
  buyer: buyerRouter,
  report: reportRouter,
})

// export type definition of API
export type AppRouter = typeof appRouter
