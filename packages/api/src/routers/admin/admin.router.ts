/*eslint-disable import/order*/
import { createTRPCRouter } from "../../trpc"
import { adminOrderReportsRouter } from "./sub-routers/adminOrderReports/adminOrderReports.router"
import { adminOrdersRouter } from "./sub-routers/adminOrders/adminOrders.router"
import { adminSupportRouter } from "./sub-routers/adminSupport/adminSupport.router"
import { adminUserRouter } from "./sub-routers/adminUser/adminUser.router"
import { statisticsRouter } from "./sub-routers/statistics/statistics.router"
import { adminPaymentCyclesRouter } from "./sub-routers/adminPaymentCycles/adminPaymentCycles.router"
import { adminReferralPaymentsRouter } from "./sub-routers/adminReferralPayments/adminReferralPayments.router"
import { adminReferralEarningsRouter } from "./sub-routers/adminReferralEarnings/adminReferralEarnings.router"
import { adminFarmsRouter } from "./sub-routers/adminFarms/adminFarms.router"

export const adminRouter = createTRPCRouter({
  users: adminUserRouter,
  statistics: statisticsRouter,
  support: adminSupportRouter,
  orderReports: adminOrderReportsRouter,
  orders: adminOrdersRouter,
  paymentCycles: adminPaymentCyclesRouter,
  referralPayments: adminReferralPaymentsRouter,
  referralEarnings: adminReferralEarningsRouter,
  farms: adminFarmsRouter,
})
