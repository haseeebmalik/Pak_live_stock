import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { AlertTriangle, ArrowLeft, Bell, Star } from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"

type OrderStatus = $Enums.OrderStatus

type OrderDetailsHeaderProps = {
  orderId: string
  status: OrderStatus
  createdAt: string
  activeBidsCount: number
  canReview: boolean
  formatDate: (iso?: string) => string
  onShowReviewModal: () => void
  onOpenSimpleReport: () => void
}

export function OrderDetailsHeader({
  orderId,
  status,
  createdAt,
  activeBidsCount,
  canReview,
  formatDate,
  onShowReviewModal,
  onOpenSimpleReport,
}: OrderDetailsHeaderProps) {
  const router = useRouter()

  const getStatusBadge = (status: OrderStatus) => {
    const styles: Record<string, string> = {
      PENDING: "bg-gray-100 text-gray-800",
      EXPIRED: "bg-orange-100 text-orange-800",
      CONFIRMED: "bg-green-100 text-green-800",
      DISPATCHED: "bg-indigo-100 text-indigo-800",
      ARRIVED: "bg-purple-100 text-purple-800",
      DELIVERED: "bg-green-100 text-green-800",
      CANCELLED: "bg-red-100 text-red-800",
      REVIEWED: "bg-green-100 text-green-800",
    }
    return styles[status] || styles.PENDING
  }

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
            <Badge className={getStatusBadge(status)}>
              {status.replace("_", " ")}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            Order placed on {formatDate(createdAt)}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2">
        {status === "ORDER_PENDING" && activeBidsCount > 0 && (
          <Button
            className="relative border-green-600 bg-green-600 text-white hover:border-green-700 hover:bg-green-700"
            onClick={() => router.push(`/client/orders/${orderId}/negotiate`)}
          >
            <span className="relative mr-2 inline-flex">
              <Bell className="size-4" />
              <span className="absolute -right-2 -top-2 inline-flex items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-4 text-white">
                {activeBidsCount}
              </span>
            </span>
            View all bids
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
