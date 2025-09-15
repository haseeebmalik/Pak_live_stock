"use client"

import { useState } from "react"

import { OrderStatus } from "@package/db"
import { Button } from "@package/ui/button"
import {
  AlertTriangle,
  Check,
  Eye,
  MessageSquare,
  Package,
  X,
} from "lucide-react"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"

type OrderActionButtonsProps = {
  orderId: string
  status: OrderStatus
  bidsCount?: number
  hasBids?: boolean
  size?: "sm" | "default" | "lg"
  className?: string
  onCancelOrder?: (orderId: string, reason: string) => void
}

// Predefined cancellation reasons for better UX and analytics
const CANCELLATION_REASONS = [
  {
    id: "no_bids_received",
    label: "No bids received",
    description: "No sellers responded to my order",
  },
  {
    id: "bids_too_expensive",
    label: "Bids too expensive",
    description: "All bids were above my budget",
  },
  {
    id: "waiting_too_long",
    label: "Waiting too long",
    description: "Order is taking longer than expected",
  },
  {
    id: "found_better_deal",
    label: "Found better deal elsewhere",
    description: "I found a better price from another source",
  },
  {
    id: "changed_requirements",
    label: "Changed my requirements",
    description: "My needs have changed since placing the order",
  },
  {
    id: "delivery_issues",
    label: "Delivery location issues",
    description: "Problems with delivery address or timing",
  },
  {
    id: "other",
    label: "Other reason",
    description: "Please specify in the text box below",
  },
]

export function OrderActionButtons({
  orderId,
  status,
  bidsCount = 0,
  hasBids = false,
  size = "sm",
  className = "",
  onCancelOrder,
}: OrderActionButtonsProps) {
  const router = useRouter()
  const { locale } = useLocale()
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [selectedReason, setSelectedReason] = useState("")
  const [customReason, setCustomReason] = useState("")

  const handleViewDetails = () => {
    router.push(`/${locale}/client/orders/${orderId}`)
  }

  const handleTrackOrder = () => {
    router.push(`/${locale}/client/orders/${orderId}#tracking`)
  }

  const handleReviewBids = () => {
    router.push(`/${locale}/client/orders/${orderId}/negotiate`)
  }

  const handleCancellationReason = () => {
    router.push(`/${locale}/client/orders/${orderId}#cancellation`)
  }

  const handleCancelOrder = () => {
    setShowCancelModal(true)
  }

  const getFinalCancellationReason = (): string => {
    if (selectedReason === "other" && customReason.trim()) {
      return customReason.trim()
    }
    return (
      CANCELLATION_REASONS.find((r) => r.id === selectedReason)?.label ||
      selectedReason
    )
  }

  const isCancelFormValid = (): boolean => {
    if (!selectedReason) return false
    if (selectedReason === "other" && !customReason.trim()) return false
    return true
  }

  const handleConfirmCancel = () => {
    if (onCancelOrder && selectedReason) {
      const finalReason = getFinalCancellationReason()
      onCancelOrder(orderId, finalReason)
    }
    setShowCancelModal(false)
    setSelectedReason("")
    setCustomReason("")
  }

  const handleReasonSelect = (reasonId: string) => {
    setSelectedReason(reasonId)
    // Clear custom reason when selecting a predefined reason (except "other")
    if (reasonId !== "other") {
      setCustomReason("")
    }
  }

  const renderViewDetailsButton = () => (
    <Button
      key="view-details"
      className={className}
      size={size}
      variant="outline"
      onClick={handleViewDetails}
    >
      <Eye className="mr-2 size-4" />
      View Details
    </Button>
  )

  const renderPendingButtons = () => {
    const buttons = []

    if (hasBids && bidsCount > 0) {
      buttons.push(
        <Button
          key="review-bids"
          className="bg-orange-600 hover:bg-orange-700"
          size={size}
          onClick={handleReviewBids}
        >
          <MessageSquare className="mr-2 size-4" />
          Review {bidsCount} Bid{bidsCount > 1 ? "s" : ""}
        </Button>
      )
    } else {
      buttons.push(
        <Button key="waiting-bids" disabled size={size} variant="outline">
          <MessageSquare className="mr-2 size-4" />
          Waiting for Bids
        </Button>
      )
    }

    if (onCancelOrder) {
      buttons.push(
        <Button
          key="cancel-order"
          size={size}
          variant="destructive"
          onClick={handleCancelOrder}
        >
          <X className="mr-2 size-4" />
          Cancel Order
        </Button>
      )
    }

    return buttons
  }

  const renderTrackOrderButton = () => (
    <Button
      key="track-order"
      size={size}
      variant="outline"
      onClick={handleTrackOrder}
    >
      <Package className="mr-2 size-4" />
      Track Order
    </Button>
  )

  const renderCancellationReasonButton = () => (
    <Button
      key="cancellation-reason"
      size={size}
      variant="outline"
      onClick={handleCancellationReason}
    >
      <AlertTriangle className="mr-2 size-4" />
      Cancellation Reason
    </Button>
  )

  const renderStatusSpecificButtons = () => {
    switch (status) {
      case OrderStatus.PENDING:
        return renderPendingButtons()
      case OrderStatus.CONFIRMED:
      case OrderStatus.DISPATCHED:
      case OrderStatus.DELIVERED:
        return [renderTrackOrderButton()]
      case OrderStatus.CANCELLED:
        return [renderCancellationReasonButton()]
      default:
        return []
    }
  }

  const renderButtons = () => {
    return [renderViewDetailsButton(), ...renderStatusSpecificButtons()]
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">{renderButtons()}</div>

      {/* Cancel Order Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Cancel Order</h3>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowCancelModal(false)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <p className="mb-6 text-sm text-muted-foreground">
              Please help us understand why you&apos;re cancelling this order.
              This helps us improve our service.
            </p>

            <div className="mb-6">
              <label
                className="mb-3 block text-sm font-medium"
                htmlFor="cancel-reason-other"
              >
                Why are you cancelling this order?
              </label>
              <div className="space-y-2">
                {CANCELLATION_REASONS.map((reason) => (
                  <button
                    key={reason.id}
                    type="button"
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      selectedReason === reason.id
                        ? "border-red-500 bg-red-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => handleReasonSelect(reason.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex size-4 items-center justify-center rounded-full border-2 ${
                          selectedReason === reason.id
                            ? "border-red-500 bg-red-500"
                            : "border-gray-300"
                        }`}
                      >
                        {selectedReason === reason.id && (
                          <Check className="size-2.5 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{reason.label}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {reason.description}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom reason text area - only show when "other" is selected */}
            {selectedReason === "other" && (
              <div className="mb-6">
                <label
                  className="mb-2 block text-sm font-medium"
                  htmlFor="cancel-reason-other"
                >
                  Please specify your reason
                </label>
                <textarea
                  className="w-full resize-none rounded-md border p-3 text-sm"
                  id="cancel-reason-other"
                  placeholder="Please provide details about why you're cancelling this order..."
                  rows={3}
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                />
              </div>
            )}

            <div className="flex gap-3">
              <Button
                className="flex-1"
                variant="outline"
                onClick={() => setShowCancelModal(false)}
              >
                Keep Order
              </Button>
              <Button
                className="flex-1"
                disabled={!isCancelFormValid()}
                variant="destructive"
                onClick={handleConfirmCancel}
              >
                Cancel Order
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
