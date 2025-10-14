import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { getUnitFor } from "@package/utils"
import { DollarSign, Droplets, Hash, Package, Tag } from "lucide-react"

import type { $Enums } from "@package/db"

import { shouldShowPriceInfo } from "@/lib/buyerStatusAndDateUtils"

type OrderStatus = $Enums.OrderStatus

type ProductDetailsCardProps = {
  productType: $Enums.FarmType
  subtype: string
  quantity: string
  totalAmount: string
  status: OrderStatus
  pricePerUnit?: number
  expiresAt?: string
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

export function ProductDetailsCard({
  productType,
  subtype,
  quantity,
  totalAmount,
  status,
  pricePerUnit,
  expiresAt,
}: ProductDetailsCardProps) {
  const formatCurrency = (amount: number | string) => {
    const numeric =
      typeof amount === "number"
        ? amount
        : Number(String(amount).replace(/[^0-9.-]/g, ""))
    if (!Number.isFinite(numeric)) return String(amount)
    const integer = Math.round(numeric)
    const withCommas = integer.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    return `PKR ${withCommas}`
  }

  const parseQuantity = (quantity: string): { value: number; unit: string } => {
    const match = quantity.match(/([0-9.,]+)\s*(.*)/)
    if (!match) return { value: 0, unit: "" }
    const value = Number(match[1].replace(/,/g, "")) || 0
    const unit = (match[2] || "").trim()
    return { value, unit }
  }

  const computePricePerUnit = (): { label: string; value?: number } => {
    const { value: qtyValue } = parseQuantity(quantity)
    const unit = getUnitFor(productType)
    if (pricePerUnit && Number.isFinite(pricePerUnit)) {
      return { label: unit, value: pricePerUnit }
    }
    const total = Number(String(totalAmount).replace(/[^0-9.-]/g, ""))
    if (qtyValue > 0 && Number.isFinite(total)) {
      return { label: unit, value: Math.round(total / qtyValue) }
    }
    return { label: unit, value: undefined }
  }

  const { label, value } = computePricePerUnit()
  const showPriceInfo = shouldShowPriceInfo(status, expiresAt)

  return (
    <Card className="h-full border-l-4 border-l-blue-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50 py-4">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-blue-900">
          <div className="rounded-full bg-blue-100 p-2">
            <Package className="size-6 text-blue-600" />
          </div>
          Product Details
        </CardTitle>
        <p className="ml-11 text-sm text-blue-700/80">
          Key information about the ordered product
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem
            containerClassName="p-2"
            icon={<Droplets className="size-4" />}
            label="Product Type"
            value={
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-100 px-3 py-1 font-semibold text-blue-800 hover:bg-blue-200">
                  {productType}
                </Badge>
              </div>
            }
          />
          <DetailItem
            containerClassName="p-2"
            icon={<Hash className="size-4" />}
            label="Subtype"
            value={
              <div className="flex items-center gap-2">
                <Badge className="bg-indigo-100 px-3 py-1 font-semibold text-indigo-800 hover:bg-indigo-200">
                  {subtype}
                </Badge>
              </div>
            }
          />
          <DetailItem
            containerClassName="p-2"
            icon={<Package className="size-4" />}
            label="Quantity"
            value={
              <span className="text-base font-semibold text-green-700">
                {quantity}
              </span>
            }
          />
          {showPriceInfo && totalAmount && (
            <DetailItem
              containerClassName="p-2"
              icon={<DollarSign className="size-4" />}
              label="Total Amount"
              value={
                <span className="text-lg font-bold text-emerald-700">
                  {formatCurrency(totalAmount)}
                </span>
              }
            />
          )}
          {showPriceInfo && value && (
            <DetailItem
              containerClassName="p-2"
              icon={<Tag className="size-4" />}
              label={`Price per ${label || "unit"}`}
              value={
                <span className="text-base font-semibold text-blue-700">
                  {formatCurrency(value)}
                </span>
              }
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
