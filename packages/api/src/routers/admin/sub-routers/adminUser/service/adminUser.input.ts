import { banSchema } from "@package/validations"
import { z } from "zod"

export const userIdInput = z.object({
  userId: z.string().min(1),
})

export type UserIdInput = z.infer<typeof userIdInput>

export const userEmailInput = z.object({
  email: z.string().min(1).max(100),
})

export type UserEmailInput = z.infer<typeof userEmailInput>

export const usersPaginationInput = z.object({
  page: z.number().int(),
  limit: z
    .number()
    .int()
    .positive()
    .refine((val) => [10, 20, 30, 40, 50, 100].includes(val), {
      message: "Invalid limit. Allowed values are: 10, 20, 30, 40, 50, 100",
    }),
})

export type UsersPaginationInput = z.infer<typeof usersPaginationInput>

export const userBanInput = banSchema.merge(
  z.object({
    userId: z.string(),
  })
)

export type UserBanInput = z.infer<typeof userBanInput>
