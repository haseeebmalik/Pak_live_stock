import { z } from "zod"

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(8).max(128),
  newPassword: z
    .string()
    .min(8)
    .max(128)
    .regex(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*]).+$/, {
      message:
        "Password must include an uppercase letter, a number, and a special character",
    }),
})

export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>
