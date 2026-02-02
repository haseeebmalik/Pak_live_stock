import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { AlertTriangle, ArrowLeft, Star } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import { useLocale } from "@/hooks/useLocale"
import {
  getSellerOrderBadgeClass,
  type SellerOrderStatus,
} from "@/lib/sellerStatusAndDateUtils"
import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

type OrderDetailsHeaderProps = {
  orderId: string
  status: string
  statusClassName?: string // Make this optional
  createdAt: string
  canReview: boolean
  onShowReviewModal: () => void
  onOpenSimpleReport: () => void
  showViewOffer?: boolean
  hasCounterOffer?: boolean
}

export function OrderDetailsHeader({
  orderId,
  status,
  statusClassName, // Destructure the new prop
  createdAt,
  canReview,
  onShowReviewModal,
  onOpenSimpleReport,
  showViewOffer,
  hasCounterOffer,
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
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <h1 className="truncate text-xl font-bold sm:text-2xl">
              {orderId}
            </h1>
            <Badge
              className={`${
                statusClassName ||
                getSellerOrderBadgeClass(status as SellerOrderStatus)
              } w-fit shrink-0`}
            >
              {status}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground sm:text-base">
            {t("header.orderPlacedOn", {
              date: formatDateConsistent(createdAt),
            })}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2">
        {showViewOffer && (
          <Button
            className="relative border-green-600 bg-green-600 text-white hover:border-green-700 hover:bg-green-700"
            onClick={() =>
              router.push(`/${locale}/seller/orders/${orderId}/negotiate`)
            }
          >
            {hasCounterOffer && (
              <span className="absolute -right-1 -top-1 inline-flex size-3 items-center justify-center rounded-full bg-red-600">
                <span className="sr-only">
                  {t("seller.counterOfferReceived")}
                </span>
              </span>
            )}
            {t("seller.viewOffer")}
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
