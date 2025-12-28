import type { UserSession } from "@package/auth/types"
import type { Name, OnboardingData, Phone, Profile } from "@package/validations"

export type UpdateUserOnboardingArgs = {
  input: OnboardingData
  session: UserSession | undefined
}

export type ChangeNameArgs = {
  input: Name
  session: UserSession
}

export type ChangePhoneArgs = {
  input: Phone
  session: UserSession
}

export type UpdateProfileArgs = {
  input: Profile
  session: UserSession
}

export type UpdateReferralPaymentDetailsArgs = {
  input: {
    referralPaymentAccNo: string
    referralPaymentAccName: string
    referralPaymentBankName: string
  }
  session: UserSession
}
