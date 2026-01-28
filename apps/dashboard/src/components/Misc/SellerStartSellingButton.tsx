/* eslint-disable react/jsx-max-depth, @typescript-eslint/no-unnecessary-condition, react/jsx-sort-props */
"use client"

import { Button } from "@package/ui/button"

import { useAuthorization } from "@/hooks/useAuthorization"
import { getMarketingUrl } from "@/lib/marketing-url"

export function SellerStartSellingButton() {
  const { role } = useAuthorization()
  const marketingUrl = getMarketingUrl()

  // Only show for seller/admin roles in the dashboard
  const isSellerUser = role === "SELLER" || role === "ADMIN"

  if (!isSellerUser) {
    return null
  }

  return (
    <Button
      className="fixed bottom-6 right-6 z-50 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-white shadow-lg transition-all duration-300 hover:from-orange-600 hover:to-orange-700 hover:shadow-xl"
      onClick={() => window.open(marketingUrl, "_blank", "noopener,noreferrer")}
      title="Start Selling"
    >
      Start Selling
    </Button>
  )
}
