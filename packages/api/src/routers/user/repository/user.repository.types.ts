import type {
  ChangeNameArgs,
  ChangePhoneArgs,
  UpdateProfileArgs,
} from "../service/user.service.types"
import type { OnboardingData } from "@package/validations"

export type ChangeNameByIdData = ChangeNameArgs["input"] & {
  userId: string
}

export type ChangePhoneByIdData = ChangePhoneArgs["input"] & {
  userId: string
}

export type UpdateProfileByIdData = UpdateProfileArgs["input"] & {
  userId: string
}

export type UpdateUserOnboardingByIdData = {
  userId: string
  // THIS IS COMMENTED: allow role (and keep lookupKey optional for future Stripe re-enable)
  // onboardingData: Omit<OnboardingData, "lookupKey">
  onboardingData: OnboardingData
}

export type UpdateReferralPaymentDetailsByIdData = {
  userId: string
  referralPaymentAccNo: string
  referralPaymentAccName: string
  referralPaymentBankName: string
}

export type UpdatePreferredLocaleByIdData = {
  userId: string
  preferredLocale: "en" | "ur"
}
