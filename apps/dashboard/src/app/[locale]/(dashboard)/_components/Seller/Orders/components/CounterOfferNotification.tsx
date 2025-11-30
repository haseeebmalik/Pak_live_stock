"use client"

import { Button } from "@package/ui/button"
import { AlertCircle, Bell } from "lucide-react"
import { useRouter } from "next/navigation"

type CounterOfferNotificationProps = {
  orderId: string
}

export function CounterOfferNotification({
  orderId,
}: CounterOfferNotificationProps) {
  const router = useRouter()

  return (
    <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
      <div className="flex items-start gap-3">
        <div className="shrink-0">
          <Bell className="size-5 text-orange-600" />
        </div>
        <div className="flex-1">
          <h4 className="mb-1 text-sm font-semibold text-orange-900">
            Buyer Counter Offer Received
          </h4>
          <p className="text-sm text-orange-700">
            The buyer has sent a counter offer against your offer. Review the
            details and respond accordingly.
          </p>
          <Button
            className="mt-2 bg-orange-600 text-white hover:bg-orange-700"
            size="sm"
            onClick={() => router.push(`/seller/orders/${orderId}/negotiate`)}
          >
            <AlertCircle className="mr-2 size-4" />
            Review Counter Offer
          </Button>
        </div>
      </div>
    </div>
  )
}
