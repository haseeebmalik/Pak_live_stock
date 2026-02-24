/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order */
import { farmsPaginationInput } from "./service/adminFarms.input"
import { adminFarmsService } from "./service/adminFarms.service"
import { adminProcedure, createTRPCRouter } from "../../../../trpc"

export const adminFarmsRouter = createTRPCRouter({
  list: adminProcedure.input(farmsPaginationInput).query(({ input }) => {
    return adminFarmsService.getFarms({ input })
  }),
})
