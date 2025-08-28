import { z } from "zod"

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  "cf-turnstile-response": z.string().min(10).max(10_000).optional(),
})

export const resetPasswordSchema = z.object({
  token: z.string().min(10).max(10_000),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*]).+$/, {
      message:
        "Password must include an uppercase letter, a number, and a special character",
    }),
  "cf-turnstile-response": z.string().min(10).max(10_000).optional(),
})

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
