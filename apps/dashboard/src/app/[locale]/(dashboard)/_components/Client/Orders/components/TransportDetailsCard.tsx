import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { MessageCircle, Phone, Truck, User } from "lucide-react"

import type { $Enums } from "@package/db"

type TransportDetailsCardProps = {
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  orderId?: string
  sellerPhone?: string
  sellerCountryCode?: string
  showShareLocation?: boolean
  orderStatus?: $Enums.OrderStatus
}

type DetailItemProps = {
  label: string
  value: React.ReactNode
  valueClassName?: string
  icon?: React.ReactNode
  containerClassName?: string
  labelClassName?: string
}

function DetailItem({
  label,
  value,
  valueClassName,
  icon,
  containerClassName,
  labelClassName,
}: DetailItemProps) {
  return (
    <div className={`space-y-2 ${containerClassName ?? ""}`}>
      <div className="flex items-center gap-2">
        {icon && <div className="text-muted-foreground">{icon}</div>}
        <p
          className={`text-xs font-medium uppercase tracking-wider ${labelClassName ?? "text-muted-foreground"}`}
        >
          {label}
        </p>
      </div>
      <div
        className={valueClassName ?? "text-base font-semibold text-foreground"}
      >
        {value}
      </div>
    </div>
  )
}

export function TransportDetailsCard({
  driverName,
  driverPhone,
  vehicleNumber,
  orderId,
  sellerPhone,
  sellerCountryCode = "+92",
  showShareLocation = false,
  orderStatus,
}: TransportDetailsCardProps) {
  const isOrderDelivered = orderStatus === "ORDER_DELIVERED"

  const handleShareLiveLocation = () => {
    if (!sellerPhone || !orderId || isOrderDelivered) return
    const fullPhone = sellerPhone.startsWith("+")
      ? sellerPhone
      : `${sellerCountryCode}${sellerPhone}`
    const phoneDigits = fullPhone.replace(/[^0-9]/g, "")
    // WhatsApp message asking seller to share live location
    const message = encodeURIComponent(
      `Hello, please share your WhatsApp live location for order ${orderId}. This will help track the delivery in real time.`
    )
    const whatsappUrl = `https://wa.me/${phoneDigits}?text=${message}`
    window.open(whatsappUrl, "_blank")
  }
  return (
    <Card className="border-l-4 border-l-purple-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-violet-50">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-purple-900">
          <div className="rounded-full bg-purple-100 p-2">
            <Truck className="size-6 text-purple-600" />
          </div>
          Transport Details
        </CardTitle>
        <p className="ml-11 text-sm text-purple-700/80">
          Assigned driver and vehicle information
        </p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {driverName && (
            <DetailItem
              containerClassName="p-4 bg-purple-50/50 rounded-lg border border-purple-100"
              label="Driver"
              value={
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-purple-100 p-2">
                    <User className="size-4 text-purple-600" />
                  </div>
                  <span className="text-base font-semibold text-purple-800">
                    {driverName}
                  </span>
                </div>
              }
            />
          )}
          {driverPhone && (
            <DetailItem
              containerClassName="p-4 bg-indigo-50/50 rounded-lg border border-indigo-100"
              label="Phone"
              value={
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-indigo-100 p-2">
                    <Phone className="size-4 text-indigo-600" />
                  </div>
                  <span className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-base font-semibold text-indigo-800">
                    {driverPhone}
                  </span>
                </div>
              }
            />
          )}
          {vehicleNumber && (
            <DetailItem
              containerClassName="p-4 bg-violet-50/50 rounded-lg border border-violet-100"
              label="Vehicle Number"
              value={
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-violet-100 p-2">
                    <Truck className="size-4 text-violet-600" />
                  </div>
                  <span className="rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 font-mono text-base font-bold tracking-wider text-violet-800">
                    {vehicleNumber}
                  </span>
                </div>
              }
            />
          )}
        </div>
        {/* Share Live Location Button */}
        {showShareLocation && sellerPhone && orderId && (
          <div className="mt-6 border-t border-purple-200 pt-6">
            <Button
              className="w-full bg-green-600 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isOrderDelivered}
              onClick={handleShareLiveLocation}
            >
              <MessageCircle className="mr-2 size-4" />
              Share Live Location with Seller
            </Button>
            <p className="mt-2 text-center text-xs text-purple-700">
              {isOrderDelivered
                ? "Order has been delivered. Live location sharing is no longer needed."
                : "Click to open WhatsApp and ask the seller to share their live location"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
