import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { AlertTriangle, ArrowLeft, Bell, Star } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import type { $Enums } from "@package/db"

import { useLocale } from "@/hooks/useLocale"
import {
  formatDate,
  getOrderBadgeClass,
  getOrderStatusText,
  isOrderTrulyExpired,
} from "@/lib/buyerStatusAndDateUtils"

type OrderStatus = $Enums.OrderStatus

type OrderDetailsHeaderProps = {
  orderId: string
  status: OrderStatus
  rawStatus?: OrderStatus
  createdAt: string
  expiresAt?: string
  activeOffersCount: number
  canReview: boolean
  onShowReviewModal: () => void
  onOpenSimpleReport: () => void
}

export function OrderDetailsHeader({
  orderId,
  status,
  rawStatus,
  createdAt,
  expiresAt,
  activeOffersCount,
  canReview,
  onShowReviewModal,
  onOpenSimpleReport,
}: OrderDetailsHeaderProps) {
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("orderDetail")

  return (
    <>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" />
          {t("header.back")}
        </Button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <h1 className="truncate text-xl font-bold sm:text-2xl">
              {orderId}
            </h1>
            <Badge className={`${getOrderBadgeClass(status)} w-fit shrink-0`}>
              {t(`tracking.statuses.${status}` as const) ||
                getOrderStatusText(status)}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground sm:text-base">
            {t("header.orderPlacedOn", { date: formatDate(createdAt) })}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2">
        {(rawStatus ?? status) === "ORDER_PENDING" &&
          activeOffersCount > 0 &&
          !isOrderTrulyExpired(rawStatus ?? status, expiresAt) && (
            <Button
              className="relative border-green-600 bg-green-600 text-white hover:border-green-700 hover:bg-green-700"
              onClick={() =>
                router.push(`/${locale}/client/orders/${orderId}/negotiate`)
              }
            >
              <span className="relative mr-2 inline-flex">
                <Bell className="size-4" />
                <span className="absolute -right-2 -top-2 inline-flex items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-4 text-white">
                  {activeOffersCount}
                </span>
              </span>
              {t("header.viewAllOffers")}
            </Button>
          )}

        {status === "ORDER_DELIVERED" && canReview && (
          <Button onClick={onShowReviewModal}>
            <Star className="mr-2 size-4" />
            {t("header.giveReview")}
          </Button>
        )}

        <Button variant="outline" onClick={onOpenSimpleReport}>
          <AlertTriangle className="mr-2 size-4" />
          {t("header.reportIssue")}
        </Button>
      </div>
    </>
  )
}
