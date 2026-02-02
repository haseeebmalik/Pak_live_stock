/* eslint-disable @typescript-eslint/no-explicit-any */

import { Button } from "@package/ui/button"
import { Spinner } from "@package/ui/spinner"
import { useTranslation } from "react-i18next"
import { useWizard } from "react-use-wizard"

type StepLayoutProps = {
  children: React.ReactNode
  handleSubmit: (callback?: any) => void
  handleBackClick?: (callback?: any) => void
  enableSkip?: boolean
  isLoading?: boolean
  submitButtonText?: string
}
export function StepLayout({
  children,
  handleSubmit,
  handleBackClick,
  enableSkip,
  isLoading,
  submitButtonText,
}: StepLayoutProps) {
  const { isLastStep, isFirstStep, previousStep, nextStep } = useWizard()
  const { t } = useTranslation("common")

  function buttonStates() {
    if (isLoading) return <Spinner />

    if (isLastStep) return submitButtonText ?? t("onboarding.submit")

    return submitButtonText ?? t("onboarding.next")
  }

  return (
    <section className="flex flex-col items-center justify-center">
      <section className="flex size-full min-h-[calc(100dvh-100px)] max-w-[660px] flex-col justify-between gap-3 sm:min-h-[650px]">
        {children}
        <section className="mt-10 flex w-full justify-between space-x-5">
          {!isFirstStep && (
            <Button
              disabled={isLoading}
              variant="outline"
              onClick={handleBackClick || previousStep}
            >
              {t("onboarding.back")}
            </Button>
          )}
          <section className="ml-auto space-x-5">
            {!isLastStep && enableSkip && (
              <Button disabled={isLoading} variant="ghost" onClick={nextStep}>
                {t("onboarding.skip")}
              </Button>
            )}
            <Button
              className="mb-6 min-w-[90px] bg-orange-600 hover:bg-orange-700"
              disabled={isLoading}
              type="submit"
              onClick={handleSubmit}
            >
              {buttonStates()}
            </Button>
          </section>
        </section>
      </section>
    </section>
  )
}
