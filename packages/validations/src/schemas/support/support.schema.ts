import { z } from "zod"

export const supportTicketSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    subject: z.string().min(1, "Subject is required"),
    message: z.string().min(1, "Message is required"),
    email: z
      .string()
      .email("Invalid email")
      .optional()
      .or(z.literal("").transform(() => undefined)),
    phone: z
      .string()
      .min(7, "Phone too short")
      .max(15, "Phone too long")
      .optional()
      .or(z.literal("").transform(() => undefined)),
    countryCode: z
      .string()
      .optional()
      .or(z.literal("").transform(() => undefined)),
    category: z
      .enum(["GENERAL", "TECHNICAL", "PAYMENTS", "PARTNERSHIP"]) // optional; priority computed server-side
      .optional(),
    userId: z.string().optional(),
    source: z.string().optional(),
    tags: z.array(z.string()).optional(),
    attachments: z.array(z.string()).optional(),
    "cf-turnstile-response": z.string().optional(), // Turnstile token for spam protection
  })
  .refine((v) => Boolean(v.email || v.phone), {
    message: "Provide at least one contact: email or phone",
    path: ["email"],
  })

export type SupportTicketInput = z.infer<typeof supportTicketSchema>
