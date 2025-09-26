"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"

export function OrderTimelineCard({
  createdAt,
  showBids,
  bidsCount,
  formatDate,
}: {
  createdAt: string
  showBids: boolean
  bidsCount?: number
  formatDate: (iso?: string) => string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="size-2 rounded-full bg-green-500" />
            <div>
              <p className="font-medium">Order Placed</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(createdAt)}
              </p>
            </div>
          </div>

          {showBids && bidsCount && bidsCount > 0 && (
            <div className="flex items-center gap-3">
              <div className="size-2 rounded-full bg-orange-500" />
              <div>
                <p className="font-medium">Bids Received</p>
                <p className="text-sm text-muted-foreground">
                  {bidsCount} seller{bidsCount !== 1 ? "s" : ""} responded
                </p>
              </div>
            </div>
          )}

          {/* Future timeline steps can be added here */}
        </div>
      </CardContent>
    </Card>
  )
}
