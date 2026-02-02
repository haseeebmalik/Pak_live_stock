/* eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition */
import { useCallback, useEffect, useMemo } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import {
  onboardingSingleStepSchemaWithKeys,
  type OnboardingData,
} from "@package/validations"
import { useSession } from "next-auth/react"
import { useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"
import { useWizard } from "react-use-wizard"

import type { FieldErrors, Resolver } from "react-hook-form"

import { useFinishOnboarding } from "./useFinishOnboarding"
import { useLocale } from "@/hooks/useLocale"
import { useOnboardingContext } from "../_contexts/onboardingContext"

function translateOnboardingErrors(
  errors: FieldErrors<OnboardingData>,
  t: (key: string) => string
): FieldErrors<OnboardingData> {
  const out: FieldErrors<OnboardingData> = {}
  for (const path of Object.keys(errors) as (keyof OnboardingData)[]) {
    const err = errors[path]
    if (err?.message && typeof err.message === "string") {
      const msg = err.message.startsWith("onboarding.")
        ? t(err.message)
        : err.message
      out[path] = { ...err, message: msg }
    } else {
      out[path] = err
    }
  }
  return out
}

export function useStepOneOnboarding() {
  const {
    // onboardingState: { name },
    dispatchOnboarding,
  } = useOnboardingContext()
  const { previousStep } = useWizard()
  const finishOnboarding = useFinishOnboarding()
  const { data: session } = useSession()
  const { locale } = useLocale()
  const { t } = useTranslation("common")

  const baseResolver = useMemo(
    () => zodResolver(onboardingSingleStepSchemaWithKeys),
    []
  )
  const resolver: Resolver<OnboardingData> = useCallback(
    async (values, formContext, options) => {
      const result = await baseResolver(values, formContext, options)
      if (result.errors && Object.keys(result.errors).length > 0) {
        return {
          values: result.values,
          errors: translateOnboardingErrors(result.errors, t),
        }
      }
      return result
    },
    [baseResolver, t]
  )

  const form = useForm<OnboardingData>({
    resolver,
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
      // Single-step onboarding: finish immediately with name, role, and current locale
      try {
        await finishOnboarding.mutateAsync({
          name,
          role,
          preferredLocale: locale,
        })
      } catch (_error) {
        // Error handling is already done in the mutation's onError callback
        // The form will show error state automatically
      }
    },
    [dispatchOnboarding, finishOnboarding, locale, previousStep]
  )

  return { form, onSubmit }
}
