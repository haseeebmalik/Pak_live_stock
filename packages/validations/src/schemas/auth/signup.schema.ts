import { z } from "zod"

export const signupSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*]).+$/, {
      message:
        "Password must include an uppercase letter, a number, and a special character",
    }),
  "cf-turnstile-response": z.string().min(10).max(10_000).optional(),
  parentRef: z.string().trim().optional(), // Optional parent referral key (parentRefKey)
  locale: z.string().min(2).max(5).optional(), // e.g. "en", "ur" for email language
})

export type SignupInput = z.infer<typeof signupSchema>
