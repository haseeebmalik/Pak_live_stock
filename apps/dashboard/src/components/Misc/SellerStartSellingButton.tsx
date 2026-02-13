/* eslint-disable react/jsx-max-depth, @typescript-eslint/no-unnecessary-condition, react/jsx-sort-props */
"use client"

import { Button } from "@package/ui/button"
import { usePathname } from "next/navigation"
import { useTranslation } from "react-i18next"

import { useAuthorization } from "@/hooks/useAuthorization"
import { getMarketingUrl } from "@/lib/marketing-url"

export function SellerStartSellingButton() {
  const pathname = usePathname()
  const { role } = useAuthorization()
  const { t } = useTranslation("dashboard")
  const marketingUrl = getMarketingUrl()

  // Only show for seller role on dashboard routes (main dashboard, seller routes, service-fee, or shared routes like referrals)
  const isSellerUser = role === "SELLER"
  const isMainDashboard =
    pathname === "/en" || pathname === "/" || pathname?.endsWith("/dashboard")
  const isSellerRoute = pathname?.includes("/seller/")
  const isServiceFeeRoute = pathname?.includes("/service-fee/")
  const isReferralsRoute = pathname?.includes("/referrals/")
  const shouldShow =
    isSellerUser &&
    (isMainDashboard || isSellerRoute || isServiceFeeRoute || isReferralsRoute)

  if (!shouldShow) {
    return null
  }

  return (
    <Button
      className="fixed bottom-6 right-6 z-50 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-white shadow-lg transition-all duration-300 hover:from-orange-600 hover:to-orange-700 hover:shadow-xl"
      onClick={() => window.open(marketingUrl, "_blank", "noopener,noreferrer")}
      title={t("seller.startSelling")}
    >
      {t("seller.startSelling")}
    </Button>
  )
}
