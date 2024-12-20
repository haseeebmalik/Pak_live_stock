import { adminRouter } from "./routers/admin/admin.router"
import { paymentsRouter } from "./routers/payments/payments.router"
import { userRouter } from "./routers/user/user.router"
import { createTRPCRouter } from "./trpc"

export const appRouter = createTRPCRouter({
  user: userRouter,
  admin: adminRouter,
  payments: paymentsRouter,
})

// export type definition of API
export type AppRouter = typeof appRouter
