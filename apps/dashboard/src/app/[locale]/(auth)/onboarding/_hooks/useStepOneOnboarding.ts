import { useCallback, useEffect } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { onboardingSingleStepSchema } from "@package/validations"
import { useSession } from "next-auth/react"
import { useForm } from "react-hook-form"
import { useWizard } from "react-use-wizard"

import type { OnboardingData } from "@package/validations"

import { useFinishOnboarding } from "./useFinishOnboarding"
import { useOnboardingContext } from "../_contexts/onboardingContext"

export function useStepOneOnboarding() {
  const {
    // onboardingState: { name },
    dispatchOnboarding,
  } = useOnboardingContext()
  const { previousStep } = useWizard()
  const finishOnboarding = useFinishOnboarding()
  const { data: session } = useSession()

  const form = useForm<OnboardingData>({
    resolver: zodResolver(onboardingSingleStepSchema),
    defaultValues: {
      name: session?.user.name || "",
      role: undefined,
    },
  })

  // Update form when session changes (e.g., after auth token refresh)
  useEffect(() => {
    if (session?.user.name) {
      form.setValue("name", session.user.name)
    }
  }, [session?.user.name, form])

  const onSubmit = useCallback(
    async (values: OnboardingData, back: boolean = false) => {
      const { name, role } = values

      dispatchOnboarding({
        type: "CHANGE_NAME",
        payload: { name },
      })

      if (back) {
        return previousStep()
      }
      // Single-step onboarding: finish immediately with name and role
      try {
        await finishOnboarding.mutateAsync({ name, role })
      } catch (_error) {
        // Error handling is already done in the mutation's onError callback
        // The form will show error state automatically
      }
    },
    [dispatchOnboarding, finishOnboarding, previousStep]
  )

  return { form, onSubmit }
}
