import { useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Copy, MessageCircle, Phone, Truck, User } from "lucide-react"

import type { $Enums } from "@package/db"

type TransportDetailsCardProps = {
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  orderId?: string
  driverCountryCode?: string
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
  driverCountryCode = "+92",
  showShareLocation = false,
  orderStatus,
}: TransportDetailsCardProps) {
  const isOrderDelivered = orderStatus === "ORDER_DELIVERED"
  const [copied, setCopied] = useState(false)

  const handleShareLiveLocation = () => {
    if (!driverPhone || !orderId || isOrderDelivered) return
    const fullPhone = driverPhone.startsWith("+")
      ? driverPhone
      : `${driverCountryCode}${driverPhone}`
    const phoneDigits = fullPhone.replace(/[^0-9]/g, "")
    // WhatsApp message asking driver to share live location
    const message = encodeURIComponent(
      `Hello, please share your WhatsApp live location for order ${orderId}. This will help track the delivery in real time.`
    )
    const whatsappUrl = `https://wa.me/${phoneDigits}?text=${message}`
    window.open(whatsappUrl, "_blank")
  }

  const handleCopyPhone = async () => {
    if (!driverPhone) return
    const fullPhone = driverPhone.startsWith("+")
      ? driverPhone
      : `${driverCountryCode}${driverPhone}`
    try {
      await navigator.clipboard.writeText(fullPhone)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      // Failed to copy
    }
  }

  return (
    <Card className="border-l-4 border-l-orange-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-orange-50 to-amber-50">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-orange-900">
          <div className="rounded-full bg-orange-100 p-2">
            <Truck className="size-6 text-orange-600" />
          </div>
          Transport Details
        </CardTitle>
        <p className="ml-11 text-sm text-orange-700/80">
          Driver and vehicle information for delivery
        </p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {driverName && (
            <DetailItem
              containerClassName="p-4 bg-orange-50/50 rounded-lg border border-orange-100"
              label="Driver"
              value={
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-orange-100 p-2">
                    <User className="size-4 text-orange-600" />
                  </div>
                  <span className="text-base font-semibold text-orange-800">
                    {driverName}
                  </span>
                </div>
              }
            />
          )}
          {driverPhone && (
            <DetailItem
              containerClassName="p-4 bg-amber-50/50 rounded-lg border border-amber-100"
              label="Phone"
              value={
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-amber-100 p-2">
                    <Phone className="size-4 text-amber-600" />
                  </div>
                  <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1 text-base font-semibold text-amber-800">
                    {driverPhone}
                  </span>
                  <Button
                    className="size-7 p-0 hover:bg-amber-100"
                    size="sm"
                    title={copied ? "Copied!" : "Copy phone number"}
                    variant="ghost"
                    onClick={handleCopyPhone}
                  >
                    <Copy
                      className={`size-3.5 ${copied ? "text-green-600" : "text-amber-600"}`}
                    />
                  </Button>
                </div>
              }
            />
          )}
          {vehicleNumber && (
            <DetailItem
              containerClassName="p-4 bg-yellow-50/50 rounded-lg border border-yellow-100"
              label="Vehicle Number"
              value={
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-yellow-100 p-2">
                    <Truck className="size-4 text-yellow-600" />
                  </div>
                  <span className="rounded-lg border border-yellow-200 bg-yellow-50 px-3 py-2 font-mono text-base font-bold tracking-wider text-yellow-800">
                    {vehicleNumber}
                  </span>
                </div>
              }
            />
          )}
        </div>
        {/* Share Live Location Button */}
        {showShareLocation && driverPhone && orderId && (
          <div className="mt-6 border-t border-orange-200 pt-6">
            <Button
              className="w-full bg-green-600 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto md:px-8"
              disabled={isOrderDelivered}
              onClick={handleShareLiveLocation}
            >
              <MessageCircle className="mr-2 size-4" />
              Ask Driver to Share Live Location
            </Button>
            <p className="mt-2 text-xs text-orange-700">
              {isOrderDelivered
                ? "Order has been delivered. Live location sharing is no longer needed."
                : "Click to open WhatsApp and ask the driver to share their live location"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
