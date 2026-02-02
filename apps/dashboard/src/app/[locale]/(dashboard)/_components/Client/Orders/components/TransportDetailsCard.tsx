import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Phone, Truck, User } from "lucide-react"
import { useTranslation } from "react-i18next"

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
  // orderId,
  // sellerPhone,
  // sellerCountryCode = "+92",
  // orderStatus,
}: TransportDetailsCardProps) {
  const { t } = useTranslation("orderDetail")

  return (
    <Card className="border-l-4 border-l-purple-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-violet-50">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-purple-900">
          <div className="rounded-full bg-purple-100 p-2">
            <Truck className="size-6 text-purple-600" />
          </div>
          {t("transport.title")}
        </CardTitle>
        <p className="ml-11 text-sm text-purple-700/80">
          {t("transport.description")}
        </p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {driverName && (
            <DetailItem
              containerClassName="p-4 bg-purple-50/50 rounded-lg border border-purple-100"
              label={t("transport.driver")}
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
              label={t("transport.phone")}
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
              label={t("transport.vehicleNumber")}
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
      </CardContent>
    </Card>
  )
}
