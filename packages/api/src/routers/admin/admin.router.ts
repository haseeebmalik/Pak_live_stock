import { createTRPCRouter } from "../../trpc"
import { adminOrderReportsRouter } from "./sub-routers/adminOrderReports/adminOrderReports.router"
import { adminOrdersRouter } from "./sub-routers/adminOrders/adminOrders.router"
import { adminSupportRouter } from "./sub-routers/adminSupport/adminSupport.router"
import { adminUserRouter } from "./sub-routers/adminUser/adminUser.router"
import { statisticsRouter } from "./sub-routers/statistics/statistics.router"

export const adminRouter = createTRPCRouter({
  users: adminUserRouter,
  statistics: statisticsRouter,
  support: adminSupportRouter,
  orderReports: adminOrderReportsRouter,
  orders: adminOrdersRouter,
})
