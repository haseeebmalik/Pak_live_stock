import { adminRouter } from "./routers/admin/admin.router"
import { buyerRouter } from "./routers/buyer/buyer.router"
import { contractRouter } from "./routers/contract/contract.router"
import { farmRouter } from "./routers/farm/farm.router"
import { orderRouter } from "./routers/order/order.router"
import { paymentsRouter } from "./routers/payments/payments.router"
import { sellerRouter } from "./routers/seller/seller.router"
import { sellerCommissionPaymentsRouter } from "./routers/seller-commission-payments/seller-commission-payments.router"
import { transportRouter } from "./routers/transport/transport.router"
import { userRouter } from "./routers/user/user.router"
import { createTRPCRouter } from "./trpc"

export const appRouter = createTRPCRouter({
  user: userRouter,
  admin: adminRouter,
  payments: paymentsRouter,
  sellerCommissionPayments: sellerCommissionPaymentsRouter,
  order: orderRouter,
  contract: contractRouter,
  farm: farmRouter,
  buyer: buyerRouter,
  seller: sellerRouter,
  transport: transportRouter,
})

// export type definition of API
export type AppRouter = typeof appRouter
