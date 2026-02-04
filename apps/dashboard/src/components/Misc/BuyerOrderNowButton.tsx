/* eslint-disable react/jsx-max-depth, @typescript-eslint/no-unnecessary-condition, import/order */
"use client"

import { Button } from "@package/ui/button"
import { areOrdersOpen } from "@package/utils"
import { usePathname, useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import { useLocale } from "@/hooks/useLocale"
import { useAuthorization } from "@/hooks/useAuthorization"

export function BuyerOrderNowButton() {
  const pathname = usePathname()
  const router = useRouter()
  const { locale } = useLocale()
  const { role } = useAuthorization()
  const { t } = useTranslation("dashboard")

  const ordersOpen = areOrdersOpen()

  // Only show for buyer role on dashboard routes when orders are open
  // and hide specifically on the create-order page.
  const isBuyerUser = role === "CLIENT"
  const isCreateOrderPage = pathname?.includes("/client/orders/new")

  if (!ordersOpen || !isBuyerUser || isCreateOrderPage) {
    return null
  }

  return (
    <Button
      className="fixed bottom-6 right-6 z-50 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-white shadow-lg transition-all duration-300 hover:from-orange-600 hover:to-orange-700 hover:shadow-xl"
      title={t("buyer.orderNow")}
      onClick={() => router.push(`/${locale}/client/orders/new`)}
    >
      {t("buyer.orderNow")}
    </Button>
  )
}
