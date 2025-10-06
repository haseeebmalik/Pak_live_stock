import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Calendar, Clock, MapPin, Navigation } from "lucide-react"

import {
  formatDateConsistent,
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
  deliveryAddress: DeliveryAddress
  deliveryDate: string
  deliveryTimeSlot: DeliveryTimeSlot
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
  deliveryAddress,
}: {
  deliveryAddress: DeliveryAddress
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
        <p className="text-sm font-medium text-gray-900">
          {deliveryAddress.fullAddress}
        </p>
        <div className="mt-2 flex gap-2">
          <ViewOnMapButton googleMapsUrl={deliveryAddress.googleMapsUrl} />
        </div>
      </div>
    </div>
  )
}

function DeliveryDateSection({ deliveryDate }: { deliveryDate: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Calendar className="size-4 text-muted-foreground" />
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Delivery Date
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
}: {
  deliveryTimeSlot: DeliveryTimeSlot
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Clock className="size-4 text-muted-foreground" />
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Delivery Time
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
  deliveryAddress,
  deliveryDate,
  deliveryTimeSlot,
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
          <DeliveryAddressSection deliveryAddress={deliveryAddress} />
          <DeliveryDateSection deliveryDate={deliveryDate} />
          <DeliveryTimeSection deliveryTimeSlot={deliveryTimeSlot} />
        </div>
      </CardContent>
    </Card>
  )
}
