import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { AlertTriangle, ArrowLeft, Star } from "lucide-react"
import { useRouter } from "next/navigation"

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
  showViewBid?: boolean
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
  showViewBid,
  hasCounterOffer,
}: OrderDetailsHeaderProps) {
  const router = useRouter()

  // Using centralized status utilities

  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>

        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              {orderId}
            </h1>
            <Badge
              className={
                statusClassName ||
                getSellerOrderBadgeClass(status as SellerOrderStatus)
              }
            >
              {status}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            Order placed on {formatDateConsistent(createdAt)}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2">
        {showViewBid && (
          <Button
            className="relative border-green-600 bg-green-600 text-white hover:border-green-700 hover:bg-green-700"
            onClick={() => router.push(`/seller/orders/${orderId}/negotiate`)}
          >
            {hasCounterOffer && (
              <span className="absolute -right-1 -top-1 inline-flex size-3 items-center justify-center rounded-full bg-red-600">
                <span className="sr-only">Counter offer received</span>
              </span>
            )}
            View bid
          </Button>
        )}

        {status === "ORDER_DELIVERED" && canReview && (
          <Button onClick={onShowReviewModal}>
            <Star className="mr-2 size-4" />
            Write Review
          </Button>
        )}

        <Button variant="outline" onClick={onOpenSimpleReport}>
          <AlertTriangle className="mr-2 size-4" />
          Report Issue
        </Button>
      </div>
    </>
  )
}
