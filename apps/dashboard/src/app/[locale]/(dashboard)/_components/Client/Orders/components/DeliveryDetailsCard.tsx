import { OrderStatus } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Calendar, MapPin, Navigation, Truck } from "lucide-react"
import { useTranslation } from "react-i18next"

import { formatDeliverySchedule } from "@/lib/buyerStatusAndDateUtils"
import { formatLocationName } from "@/lib/sellerStatusAndDateUtils/dateUtils"

type DeliveryAddress = string

type DeliveryTimeSlot = {
  startTime: string
  endTime: string
  timezone: string
}

type DeliveryDetailsCardProps = {
  deliveryLocation: DeliveryAddress
  deliveryDate: string
  deliveryTimeSlot: DeliveryTimeSlot
  deliveryProvince?: string
  deliveryDistrict?: string
  deliveryTehsil?: string
  hasOwnVehicle?: boolean
  orderStatus?: OrderStatus
}

export function DeliveryDetailsCard({
  deliveryLocation,
  deliveryDate,
  deliveryTimeSlot,
  deliveryProvince,
  deliveryDistrict,
  deliveryTehsil,
  hasOwnVehicle,
  orderStatus,
}: DeliveryDetailsCardProps) {
  // Check if order is confirmed or beyond
  const confirmedStatuses: OrderStatus[] = [
    OrderStatus.ORDER_CONFIRMED,
    OrderStatus.ORDER_DISPATCHED,
    OrderStatus.ORDER_ARRIVED,
    OrderStatus.ORDER_DELIVERED,
    OrderStatus.BUYER_ON_WAY,
    OrderStatus.BUYER_ARRIVED,
  ]
  const isOrderConfirmed =
    orderStatus && confirmedStatuses.includes(orderStatus as OrderStatus)
  const { t } = useTranslation("orderDetail")
  return (
    <Card className="h-full border-l-4 border-l-green-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-green-50 to-emerald-50 py-4">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-green-900">
          <div className="rounded-full bg-green-100 p-2">
            <MapPin className="size-6 text-green-600" />
          </div>
          {t("deliveryDetails.title")}
        </CardTitle>
        <p className="ml-11 text-sm text-green-700/80">
          {t("deliveryDetails.description")}
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Delivery Address - hide raw map URL and external link button */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" />
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {t("deliveryDetails.deliveryAddress")}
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
              {deliveryLocation && (
                <Button
                  className="mt-2"
                  size="sm"
                  variant="outline"
                  onClick={() => window.open(deliveryLocation, "_blank")}
                >
                  <Navigation className="mr-1 size-3" />
                  {t("deliveryDetails.viewOnMap")}
                </Button>
              )}
            </div>
          </div>

          {/* Delivery Schedule */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Calendar className="size-4 text-muted-foreground" />
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {hasOwnVehicle === true
                  ? t("deliveryDetails.pickUpSchedule")
                  : t("deliveryDetails.deliverySchedule")}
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

          {/* Transport Info - Only show when order is confirmed */}
          {isOrderConfirmed && typeof hasOwnVehicle !== "undefined" && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Truck className="size-4 text-muted-foreground" />
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t("deliveryDetails.transportProvider")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="px-3 py-1" variant="outline">
                  {hasOwnVehicle
                    ? t("deliveryDetails.buyerProvidingTransport")
                    : t("deliveryDetails.sellerProvidingTransport")}
                </Badge>
              </div>
            </div>
          )}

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
