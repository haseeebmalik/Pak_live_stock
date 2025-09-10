import type { ChangeNameArgs } from "../service/user.service.types"
import type { OnboardingData } from "@package/validations"

export type ChangeNameByIdData = ChangeNameArgs["input"] & {
  userId: string
}

export type UpdateUserOnboardingByIdData = {
  userId: string
  // THIS IS COMMENTED: allow role (and keep lookupKey optional for future Stripe re-enable)
  // onboardingData: Omit<OnboardingData, "lookupKey">
  onboardingData: OnboardingData
}
