"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { AlertTriangle } from "lucide-react"

import { formatDate } from "@/lib/buyerStatusAndDateUtils"

type Props = {
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: string
  cancelledAt?: string
  cancellationReason?: string
  onPlaceNewOrder: () => void
  onContactSupport: () => void
}

export function CancellationDetails({
  cancelledBy,
  cancelledAtStage,
  cancelledAt,
  cancellationReason,
  onPlaceNewOrder,
  onContactSupport,
}: Props) {
  return (
    <div id="cancellation">
      <Card className="border-l-4 border-red-200 border-l-red-500 bg-red-50/50 shadow-md transition-shadow duration-200 hover:shadow-lg">
        <CardHeader className="border-b bg-gradient-to-r from-red-50 to-rose-50">
          <CardTitle className="flex items-center text-red-900">
            <AlertTriangle className="mr-2 size-5" />
            Order Cancelled
          </CardTitle>
          <p className="text-sm text-red-700">
            This order was cancelled and will not be processed
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border border-red-200 bg-white p-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Cancelled By</p>
                <p className="text-lg font-semibold capitalize">
                  {cancelledBy?.toLowerCase()}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  Cancelled At Stage
                </p>
                <p className="text-lg font-semibold">
                  {cancelledAtStage?.replace("_", " ")}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Cancelled On</p>
                <p className="text-lg font-semibold">
                  {cancelledAt ? formatDate(cancelledAt) : "N/A"}
                </p>
              </div>
            </div>
          </div>

          {cancellationReason && (
            <div className="rounded-lg border border-red-200 bg-white p-4">
              <h4 className="mb-2 font-semibold text-red-800">
                Cancellation Reason
              </h4>
              <p className="leading-relaxed text-gray-700">
                {cancellationReason}
              </p>
            </div>
          )}

          <div className="rounded-lg border border-red-200 bg-white p-4">
            <h4 className="mb-2 font-semibold text-red-800">What This Means</h4>
            <ul className="space-y-1 text-sm text-gray-700">
              <li>• This order will not be processed or delivered</li>
              <li>
                • Any payments made will be refunded within 3-5 business days
              </li>
              <li>• You can place a new order if needed</li>
              <li>• Contact support if you have any questions</li>
            </ul>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onPlaceNewOrder}>
              Place New Order
            </Button>
            <Button variant="outline" onClick={onContactSupport}>
              Contact Support
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
