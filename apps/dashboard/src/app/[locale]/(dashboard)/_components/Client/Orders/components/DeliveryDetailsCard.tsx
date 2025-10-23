import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Calendar, MapPin, Navigation } from "lucide-react"

import { formatDeliverySchedule } from "@/lib/buyerStatusAndDateUtils"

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
}

export function DeliveryDetailsCard({
  deliveryLocation,
  deliveryDate,
  deliveryTimeSlot,
}: DeliveryDetailsCardProps) {
  return (
    <Card className="h-full border-l-4 border-l-green-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-green-50 to-emerald-50 py-4">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-green-900">
          <div className="rounded-full bg-green-100 p-2">
            <MapPin className="size-6 text-green-600" />
          </div>
          Delivery Details
        </CardTitle>
        <p className="ml-11 text-sm text-green-700/80">
          Delivery location and timing information
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Delivery Address */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" />
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Delivery Address
              </p>
            </div>
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="text-sm font-medium text-gray-900">
                {deliveryLocation.fullAddress}
              </p>
              <Button
                className="mt-2"
                size="sm"
                variant="outline"
                onClick={() =>
                  window.open(deliveryLocation.googleMapsUrl, "_blank")
                }
              >
                <Navigation className="mr-1 size-3" />
                View on Map
              </Button>
            </div>
          </div>

          {/* Delivery Schedule */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Calendar className="size-4 text-muted-foreground" />
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Delivery Schedule
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 px-3 py-1 font-semibold text-green-800 hover:bg-green-200">
                {formatDeliverySchedule(deliveryDate, deliveryTimeSlot, {
                  includeTime: true,
                })}
              </Badge>
            </div>
          </div>

          {/* Contact Information */}
          {/* <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Phone className="size-4 text-muted-foreground" />
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Contact
              </p>
            </div>
            <div className="text-sm text-muted-foreground">
              Contact the seller for delivery coordination
            </div>
          </div> */}
        </div>
      </CardContent>
    </Card>
  )
}
