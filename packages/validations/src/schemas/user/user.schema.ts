import { z } from "zod"

export const nameSchema = z.object({
  name: z
    .string({ required_error: "Please enter your name" })
    .min(1, "Name must be atleast 1 character long")
    .max(30, "Name must be at most 30 characters long")
    .refine((name) => /^[A-Za-z\s]+$/.test(name), {
      message: "Name must contain only alphabetic characters",
    }),
})

export type Name = z.infer<typeof nameSchema>

export const phoneSchema = z.object({
  phone: z
    .string({ required_error: "Please enter your phone number" })
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must be at most 15 digits")
    .refine((phone) => /^\+?[0-9\s\-()]+$/.test(phone), {
      message:
        "Phone number must contain only digits, spaces, hyphens, parentheses, and optional + prefix",
    }),
})

export type Phone = z.infer<typeof phoneSchema>

export const profileSchema = z.object({
  name: z
    .string({ required_error: "Please enter your name" })
    .min(1, "Name must be atleast 1 character long")
    .max(30, "Name must be at most 30 characters long")
    .refine((name) => /^[A-Za-z\s]+$/.test(name), {
      message: "Name must contain only alphabetic characters",
    }),
  countryCode: z
    .string({ required_error: "Please select a country code" })
    .min(1, "Country code is required"),
  phone: z
    .string({ required_error: "Please enter your phone number" })
    .min(1, "Phone number is required")
    .max(20, "Phone number must be at most 20 characters")
    .refine((phone) => /^\+?[0-9\s\-()]+$/.test(phone), {
      message:
        "Phone number must contain only digits, spaces, hyphens, parentheses, and optional + prefix",
    }),
})

export type Profile = z.infer<typeof profileSchema>

export const planAndIntervalSchema = z.object({
  plan: z.enum(["BASIC", "PRO", "PREMIUM"], {
    required_error: "Please select a plan",
  }),
  interval: z.enum(["monthly", "yearly"], {
    required_error: "Please select a billing interval",
  }),
})

export type PlanAndInterval = z.infer<typeof planAndIntervalSchema>
export type Plan = Pick<PlanAndInterval, "plan">
export type Interval = Pick<PlanAndInterval, "interval">

// Role schema aligned with current Role enum in Prisma.
export const roleSchema = z.enum(["CLIENT", "SELLER", "ADMIN"])

// THIS IS COMMENTED: Stripe plan `lookupKey` made optional to support single-step onboarding.
// Keep it here for future re-enablement of plan selection.
export const onboardingSchema = z
  .object({
    // THIS IS COMMENTED: lookupKey remains optional for future Stripe plan selection.
    lookupKey: z.string().optional(),
    role: roleSchema,
  })
  .merge(nameSchema)

export type OnboardingData = z.infer<typeof onboardingSchema>

// Convenience schema for single-step onboarding UI
export const onboardingSingleStepSchema = nameSchema.merge(
  z.object({ role: roleSchema })
)

// Referral Payment Details Schema
export const referralPaymentDetailsSchema = z.object({
  referralPaymentAccNo: z
    .string({ required_error: "Please enter your account number" })
    .min(1, "Account number is required")
    .refine((accNo) => /^[0-9]+$/.test(accNo), {
      message: "Account number must contain only digits",
    }),
  referralPaymentAccName: z
    .string({ required_error: "Please enter your account name" })
    .min(1, "Account name is required")
    .max(50, "Account name must be at most 50 characters")
    .refine((name) => /^[A-Za-z\s]+$/.test(name), {
      message: "Account name must contain only alphabetic characters",
    }),
  referralPaymentBankName: z.enum(["easypaisa", "jazzcash"], {
    required_error: "Please select a payment method",
  }),
})

export type ReferralPaymentDetails = z.infer<
  typeof referralPaymentDetailsSchema
>
