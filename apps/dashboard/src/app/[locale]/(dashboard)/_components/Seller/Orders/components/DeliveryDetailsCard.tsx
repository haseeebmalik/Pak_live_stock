import { useState } from "react"

import { OrderStatus } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  Calendar,
  Clock,
  Copy,
  MapPin,
  Navigation,
  Phone,
  Truck,
  User,
} from "lucide-react"

import type { $Enums } from "@package/db"

import {
  formatDateConsistent,
  formatLocationName,
  formatTimeSlot,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

type DeliveryAddress = {
  coordinates: { lat: number; lng: number }
  googleMapsUrl: string
  fullAddress: string
}

type DeliveryTimeSlot = {
  startTime: string
  endTime: string
  timezone: string
}

type DeliveryDetailsCardProps = {
  deliveryLocation: DeliveryAddress
  deliveryDate: string
  deliveryTimeSlot: DeliveryTimeSlot
  orderStatus: $Enums.OrderStatus
  buyerName?: string
  buyerPhone?: string
  deliveryProvince?: string
  deliveryDistrict?: string
  deliveryTehsil?: string
  hasOwnVehicle?: boolean
}

function ViewOnMapButton({ googleMapsUrl }: { googleMapsUrl: string }) {
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={() => window.open(googleMapsUrl, "_blank")}
    >
      <Navigation className="mr-1 size-3" />
      View on Map
    </Button>
  )
}

function DeliveryAddressSection({
  deliveryLocation,
  deliveryProvince,
  deliveryDistrict,
  deliveryTehsil,
}: {
  deliveryLocation: DeliveryAddress
  deliveryProvince?: string
  deliveryDistrict?: string
  deliveryTehsil?: string
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <MapPin className="size-4 text-muted-foreground" />
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Delivery Address
        </p>
      </div>
      <div className="rounded-lg bg-gray-50 p-3">
        {/* Address breakdown */}
        {(deliveryProvince || deliveryDistrict || deliveryTehsil) && (
          <div className="mb-3 text-sm text-gray-700">
            {[
              formatLocationName(deliveryTehsil),
              formatLocationName(deliveryDistrict),
              formatLocationName(deliveryProvince),
            ]
              .filter(Boolean)
              .join(", ")}
          </div>
        )}
        <div className="mt-2 flex gap-2">
          <ViewOnMapButton googleMapsUrl={deliveryLocation.googleMapsUrl} />
        </div>
      </div>
    </div>
  )
}

function DeliveryDateSection({
  deliveryDate,
  hasOwnVehicle,
}: {
  deliveryDate: string
  hasOwnVehicle?: boolean
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Calendar className="size-4 text-muted-foreground" />
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {hasOwnVehicle ? "Pick up Date" : "Delivery Date"}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge className="bg-green-100 px-3 py-1 font-semibold text-green-800 hover:bg-green-200">
          {formatDateConsistent(deliveryDate)}
        </Badge>
      </div>
    </div>
  )
}

function DeliveryTimeSection({
  deliveryTimeSlot,
  hasOwnVehicle,
}: {
  deliveryTimeSlot: DeliveryTimeSlot
  hasOwnVehicle?: boolean
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Clock className="size-4 text-muted-foreground" />
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {hasOwnVehicle ? "Pick up Time" : "Delivery Time"}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge className="bg-blue-100 px-3 py-1 font-semibold text-blue-800 hover:bg-blue-200">
          {formatTimeSlot(deliveryTimeSlot)}
        </Badge>
      </div>
    </div>
  )
}

function CopyPhoneButton({ phoneNumber }: { phoneNumber: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(phoneNumber)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000) // Reset after 2 seconds
    } catch (err) {
      // console.error('Failed to copy phone number:', err)
    }
  }

  return (
    <Button
      className="size-6 p-0 hover:bg-gray-200"
      size="sm"
      title={copied ? "Copied!" : "Copy phone number"}
      variant="ghost"
      onClick={handleCopy}
    >
      <Copy
        className={`size-3 ${copied ? "text-green-600" : "text-gray-500"}`}
      />
    </Button>
  )
}

function TransportProviderSection({
  orderStatus,
  hasOwnVehicle,
}: {
  orderStatus: $Enums.OrderStatus
  hasOwnVehicle?: boolean
}) {
  // Check if order is confirmed or beyond
  const confirmedStatuses: OrderStatus[] = [
    OrderStatus.ORDER_CONFIRMED,
    OrderStatus.ORDER_DISPATCHED,
    OrderStatus.ORDER_ARRIVED,
    OrderStatus.ORDER_DELIVERED,
    OrderStatus.BUYER_ON_WAY,
    OrderStatus.BUYER_ARRIVED,
  ]
  const isOrderConfirmed = confirmedStatuses.includes(
    orderStatus as OrderStatus
  )

  // Only show when order is confirmed
  if (!isOrderConfirmed || typeof hasOwnVehicle === "undefined") {
    return null
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Truck className="size-4 text-muted-foreground" />
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Transport Provider
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge className="px-3 py-1" variant="outline">
          {hasOwnVehicle
            ? "Buyer providing transport"
            : "Seller providing transport"}
        </Badge>
      </div>
    </div>
  )
}

function BuyerInfoSection({
  orderStatus,
  buyerName,
  buyerPhone,
}: {
  orderStatus: $Enums.OrderStatus
  buyerName?: string
  buyerPhone?: string
}) {
  // Show buyer phone only when order status is confirmed and beyond
  const shouldShowBuyerPhone = [
    "ORDER_CONFIRMED",
    "ORDER_DISPATCHED",
    "ORDER_ARRIVED",
    "ORDER_DELIVERED",
    "BUYER_ON_WAY",
    "BUYER_ARRIVED",
  ].includes(orderStatus)

  // Generate a blurred placeholder phone number (format: +92 XXX XXX XXXX)
  const generateBlurredPhone = () => {
    return "+92 XXX XXX XXXX"
  }

  if (!buyerName && !buyerPhone) {
    return null
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <User className="size-4 text-muted-foreground" />
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Buyer Information
        </p>
      </div>
      <div className="rounded-lg bg-gray-50 p-3">
        {buyerName && (
          <div className="mb-2 flex items-center gap-2">
            <User className="size-4 text-gray-600" />
            <p className="text-sm font-medium text-gray-900">{buyerName}</p>
          </div>
        )}
        {buyerPhone && shouldShowBuyerPhone && (
          <div className="flex items-center gap-2">
            <Phone className="size-4 text-gray-600" />
            <p className="text-sm font-medium text-gray-900">{buyerPhone}</p>
            <CopyPhoneButton phoneNumber={buyerPhone} />
          </div>
        )}
        {!shouldShowBuyerPhone && (
          <div className="flex items-center gap-2">
            <Phone className="size-4 text-gray-400" />
            <p
              className="select-none text-sm font-medium text-gray-400 blur-[2px]"
              style={{
                textShadow: "0 0 8px rgba(0,0,0,0.5)",
                letterSpacing: "0.05em",
              }}
            >
              {generateBlurredPhone()}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function DeliveryDetailsIcon() {
  return (
    <div className="rounded-full bg-green-100 p-2">
      <MapPin className="size-6 text-green-600" />
    </div>
  )
}

function DeliveryDetailsHeader() {
  return (
    <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-green-900">
      <DeliveryDetailsIcon />
      Delivery Details
    </CardTitle>
  )
}

export function DeliveryDetailsCard({
  deliveryLocation,
  deliveryDate,
  deliveryTimeSlot,
  orderStatus,
  buyerName,
  buyerPhone,
  deliveryProvince,
  deliveryDistrict,
  deliveryTehsil,
  hasOwnVehicle,
}: DeliveryDetailsCardProps) {
  return (
    <Card className="h-full border-l-4 border-l-green-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-green-50 to-emerald-50 py-4">
        <DeliveryDetailsHeader />
        <p className="ml-11 text-sm text-green-700/80">
          Delivery location and timing information
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-4">
          <DeliveryAddressSection
            deliveryDistrict={deliveryDistrict}
            deliveryLocation={deliveryLocation}
            deliveryProvince={deliveryProvince}
            deliveryTehsil={deliveryTehsil}
          />
          <DeliveryDateSection
            deliveryDate={deliveryDate}
            hasOwnVehicle={hasOwnVehicle}
          />
          <DeliveryTimeSection
            deliveryTimeSlot={deliveryTimeSlot}
            hasOwnVehicle={hasOwnVehicle}
          />
          <TransportProviderSection
            hasOwnVehicle={hasOwnVehicle}
            orderStatus={orderStatus}
          />
          <BuyerInfoSection
            buyerName={buyerName}
            buyerPhone={buyerPhone}
            orderStatus={orderStatus}
          />
        </div>
      </CardContent>
    </Card>
  )
}
