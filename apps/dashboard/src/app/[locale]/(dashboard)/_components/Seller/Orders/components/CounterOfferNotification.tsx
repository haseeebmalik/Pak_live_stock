"use client"

import { Button } from "@package/ui/button"
import { AlertCircle, Bell } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import { useLocale } from "@/hooks/useLocale"

type CounterOfferNotificationProps = {
  orderId: string
}

export function CounterOfferNotification({
  orderId,
}: CounterOfferNotificationProps) {
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("orderDetail")

  return (
    <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
      <div className="flex items-start gap-3">
        <div className="shrink-0">
          <Bell className="size-5 text-orange-600" />
        </div>
        <div className="flex-1">
          <h4 className="mb-1 text-sm font-semibold text-orange-900">
            {t("seller.counterOffer.title")}
          </h4>
          <p className="text-sm text-orange-700">
            {t("seller.counterOffer.description")}
          </p>
          <Button
            className="mt-2 bg-orange-600 text-white hover:bg-orange-700"
            size="sm"
            onClick={() =>
              router.push(`/${locale}/seller/orders/${orderId}/negotiate`)
            }
          >
            <AlertCircle className="mr-2 size-4" />
            {t("seller.counterOffer.button")}
          </Button>
        </div>
      </div>
    </div>
  )
}
