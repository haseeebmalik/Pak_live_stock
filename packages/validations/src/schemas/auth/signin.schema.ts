import { z } from "zod"

export const signinSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
  // Optional on client; server will ignore if Turnstile disabled
  turnstileToken: z
    .string()
    .min(10, { message: "Invalid Turnstile token" })
    .max(10_000, { message: "Turnstile token too long" })
    .optional(),
})

export type SigninInput = z.infer<typeof signinSchema>
