/* eslint-disable import/order, sort-imports, react/jsx-sort-props */
import { useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Copy, Phone, Truck, User } from "lucide-react"
import { useTranslation } from "react-i18next"

type TransportDetailsCardProps = {
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  driverCountryCode?: string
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
  driverCountryCode = "+92",
}: TransportDetailsCardProps) {
  const { t } = useTranslation("orderDetail")
  const [copied, setCopied] = useState(false)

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
          {t("transport.title")}
        </CardTitle>
        <p className="ml-11 text-sm text-orange-700/80">
          {t("transport.description")}
        </p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {driverName && (
            <DetailItem
              containerClassName="p-4 bg-orange-50/50 rounded-lg border border-orange-100"
              label={t("transport.driver")}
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
              label={t("transport.phone")}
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
                    title={
                      copied
                        ? t("sellerInfo.copied")
                        : t("sellerInfo.copyPhone")
                    }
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
              label={t("transport.vehicleNumber")}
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
      </CardContent>
    </Card>
  )
}
