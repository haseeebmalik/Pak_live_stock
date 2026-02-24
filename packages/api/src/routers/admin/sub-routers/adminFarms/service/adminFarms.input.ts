/*eslint-disable import/order*/
import { z } from "zod"

import { FarmStatus } from "@package/db"

export const farmsPaginationInput = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(100),
  search: z.string().trim().min(1).max(100).optional(),
  status: z.nativeEnum(FarmStatus).optional(),
})

export type FarmsPaginationInput = z.infer<typeof farmsPaginationInput>
