/* eslint-disable import/order, sort-imports */
"use client"

import { useSession } from "next-auth/react"
import { useTranslation } from "react-i18next"

import { useToast } from "@package/ui/toast"

import { useLocale } from "@/hooks/useLocale"
import { getAndClearOrderAction } from "@/lib/marketing-auth"
import { api } from "@/lib/trpc/react"

export function useFinishOnboarding() {
  const { update } = useSession()
  const { locale } = useLocale()
  const { t } = useTranslation("common")
  const { toast } = useToast()

  return api.user.updateUserOnboarding.useMutation({
    onSuccess: async () => {
      try {
        await update()

        // Check for pending order action from marketing site and clear it
        const pendingAction = getAndClearOrderAction()
        if (pendingAction) {
          const { orderId, action } = pendingAction
          // Redirect to the intended page (negotiation or order details)
          if (action === "offer") {
            window.location.href = `/${locale}/seller/orders/${orderId}/negotiate`
          } else {
            window.location.href = `/${locale}/client/orders/${orderId}`
          }
        } else {
          // Default redirect to dashboard (respect current locale)
          window.location.href = `/${locale}/`
        }
      } catch (_error) {
        // On error, still check for pending action and clear it
        const pendingAction = getAndClearOrderAction()
        if (pendingAction) {
          const { orderId, action } = pendingAction
          if (action === "offer") {
            window.location.href = `/${locale}/seller/orders/${orderId}/negotiate`
          } else {
            window.location.href = `/${locale}/client/orders/${orderId}`
          }
        } else {
          // Fallback redirect should also respect locale
          window.location.href = `/${locale}/`
        }
      }
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: t("onboarding.toast.errorTitle"),
        description: t("onboarding.toast.errorDescription"),
      })
    },
  })
}
