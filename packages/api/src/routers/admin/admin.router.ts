import { createTRPCRouter } from "../../trpc"
import { adminSupportRouter } from "./sub-routers/adminSupport/adminSupport.router"
import { adminUserRouter } from "./sub-routers/adminUser/adminUser.router"
import { statisticsRouter } from "./sub-routers/statistics/statistics.router"

export const adminRouter = createTRPCRouter({
  users: adminUserRouter,
  statistics: statisticsRouter,
  support: adminSupportRouter,
})
