import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Calendar, Home, MapPin } from "lucide-react"

import { formatDeliverySchedule } from "@statusAndDateUtils"

type DeliveryDetailsCardProps = {
  deliveryDate?: string
  deliveryTimeSlot?: {
    startTime: string
    endTime: string
    timezone: string
  }
  deliveryAddress: string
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

export function DeliveryDetailsCard({
  deliveryDate,
  deliveryTimeSlot,
  deliveryAddress,
}: DeliveryDetailsCardProps) {
  return (
    <Card className="h-full border-l-4 border-l-green-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-green-50 to-emerald-50 py-4">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-green-900">
          <div className="rounded-full bg-green-100 p-2">
            <MapPin className="size-6 text-green-600" />
          </div>
          Delivery Information
        </CardTitle>
        <p className="ml-11 text-sm text-green-700/80">
          Schedule and destination for this delivery
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem
            containerClassName="p-2"
            icon={<Calendar className="size-4" />}
            label="Delivery Schedule"
            value={
              <div className="flex items-center gap-2 text-base font-semibold text-green-700">
                {deliveryDate
                  ? formatDeliverySchedule(deliveryDate, deliveryTimeSlot)
                  : "Not specified"}
              </div>
            }
          />
          <DetailItem
            containerClassName="p-2 sm:col-span-2"
            icon={<Home className="size-4" />}
            label="Delivery Address"
            value={
              <div className="text-base font-medium leading-relaxed text-emerald-800">
                {deliveryAddress}
              </div>
            }
          />
        </div>
      </CardContent>
    </Card>
  )
}
