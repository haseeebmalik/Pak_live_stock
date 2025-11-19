"use client"

import { Button } from "@package/ui/button"

import type { TurnstileStatus } from "@/hooks/useTurnstile"
import type { OrderInput } from "@package/validations"

import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"

interface OrderSubmissionProps {
  enabled: boolean
  turnstileStatus: TurnstileStatus
  setTurnstileStatus: (status: TurnstileStatus) => void
  isVerifying: boolean
  isRedirecting: boolean
  executeTurnstile: React.MutableRefObject<(() => void) | undefined>
  isPending: boolean
  isSubmitting: boolean
  onSubmit: (data: OrderInput, token?: string) => Promise<void>
  formData: OrderInput
  getButtonText: () => string
}

export function OrderSubmission({
  enabled,
  turnstileStatus,
  setTurnstileStatus,
  isVerifying,
  isRedirecting,
  executeTurnstile,
  isPending,
  isSubmitting,
  onSubmit,
  formData,
  getButtonText,
}: OrderSubmissionProps) {
  return (
    <>
      {/* Turnstile Widget */}
      {enabled && (
        <TurnstileWidget
          className="pt-1"
          execute={executeTurnstile}
          onStatusChange={setTurnstileStatus}
          onToken={async (token) => {
            await onSubmit(formData, token)
          }}
        />
      )}

      {/* Submit Button */}
      <Button
        className="w-full bg-orange-600 hover:bg-orange-700"
        isLoading={isPending || isVerifying || isRedirecting}
        size="lg"
        type="submit"
        disabled={
          isSubmitting ||
          isPending ||
          isVerifying ||
          isRedirecting ||
          (enabled &&
            (turnstileStatus === "loading" || turnstileStatus === "error"))
        }
      >
        {getButtonText()}
      </Button>
    </>
  )
}
