"use client"

import { Button } from "@package/ui/button"
import { Eye } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import { useLocale } from "@/hooks/useLocale"

type OrderActionButtonsProps = {
  orderId: string
  size?: "sm" | "default" | "lg"
  className?: string
}

export function OrderActionButtons({
  orderId,
  size = "sm",
  className = "",
}: OrderActionButtonsProps) {
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("dashboard")

  const handleViewDetails = () => {
    router.push(`/${locale}/client/orders/${orderId}`)
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        className={`w-full sm:w-auto ${className}`}
        size={size}
        variant="outline"
        onClick={handleViewDetails}
      >
        <Eye className="mr-2 size-4" />
        {t("orderListItem.viewDetails")}
      </Button>
    </div>
  )
}
