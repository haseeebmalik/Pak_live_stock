/*eslint-disable import/order, sort-imports, no-nested-ternary, @typescript-eslint/no-unnecessary-condition */
import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  type ChickenWeightRange,
  EGG_SIZE_LABELS,
  EGG_SIZE_WEIGHTS,
  type EggSize,
  BUYER_SERVICE_FEE,
  getUnitFor,
} from "@package/utils"
import { DollarSign, Droplets, Hash, Package, Tag, Weight } from "lucide-react"

import type { $Enums } from "@package/db"

import { useAuth } from "@/hooks/useAuth"
import { shouldShowPriceInfo } from "@/lib/buyerStatusAndDateUtils"

type OrderStatus = $Enums.OrderStatus

type ProductDetailsCardProps = {
  productType: $Enums.FarmType
  subtype: string
  quantity: string
  totalAmount: string
  status: OrderStatus
  pricePerUnit?: number
  buyerServiceFee?: number
  expiresAt?: string
  weightRangeInKgPerUnit?: ChickenWeightRange
  eggSize?: EggSize
  eggCategory?: "TABLE_EGGS" | "HATCHING_EGGS"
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
  buyerServiceFee,
  expiresAt,
  weightRangeInKgPerUnit,
  eggSize,
  eggCategory,
}: ProductDetailsCardProps) {
  const { userQuery } = useAuth()
  const freeOrdersRemaining = userQuery.data?.freeOrdersRemaining ?? 0
  const hasFreeOrders = freeOrdersRemaining > 0

  // Use the actual buyerServiceFee from order if available
  // For pending orders, check if buyer currently has free orders
  const actualServiceFee =
    buyerServiceFee !== undefined &&
    buyerServiceFee !== null &&
    Number.isFinite(buyerServiceFee)
      ? buyerServiceFee
      : hasFreeOrders
        ? 0
        : BUYER_SERVICE_FEE

  // Show discount UI if:
  // 1. Order had a free order applied (service fee is 0), OR
  // 2. Order is pending and buyer currently has free orders
  const showDiscountUI =
    actualServiceFee === 0 && (buyerServiceFee === 0 || hasFreeOrders)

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

  const parseQuantity = (
    quantity: string
  ): { value: number; unit: string; rawNumeric: string } => {
    const match = quantity.match(/([0-9.,]+)\s*(.*)/)
    if (!match)
      return {
        value: 0,
        unit: "",
        rawNumeric: "0",
      }
    const rawNumeric = match[1]
    const value = Number(rawNumeric.replace(/,/g, "")) || 0
    const unit = (match[2] || "").trim()
    return { value, unit, rawNumeric }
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

  // Calculate total amount including buyer service fee
  const calculateTotalWithFee = (): string => {
    const baseTotal = Number(String(totalAmount).replace(/[^0-9.-]/g, "")) || 0
    const totalWithFee = baseTotal + actualServiceFee
    return totalWithFee.toString()
  }

  const finalTotalAmount = calculateTotalWithFee()
  const baseTotal = Number(String(totalAmount).replace(/[^0-9.-]/g, "")) || 0
  // Calculate total with full service fee for strikethrough display
  const totalWithFullFee = baseTotal + BUYER_SERVICE_FEE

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
          {!(productType === "EGG" && eggCategory) && (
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
          )}
          {productType === "CHICKEN" && weightRangeInKgPerUnit && (
            <DetailItem
              containerClassName="p-2"
              icon={<Weight className="size-4" />}
              label="Weight Range (per chick)"
              value={
                <div className="flex items-center gap-2">
                  <Badge className="bg-orange-100 px-3 py-1 font-semibold text-orange-800 hover:bg-orange-200">
                    {weightRangeInKgPerUnit}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    per chick
                  </span>
                </div>
              }
            />
          )}

          {productType === "EGG" && (eggCategory || subtype) && (
            <DetailItem
              containerClassName="p-2"
              icon={<Package className="size-4" />}
              label="Egg Category/Subtype"
              value={
                <div className="flex flex-wrap items-center gap-2">
                  {eggCategory && (
                    <Badge className="bg-amber-100 px-3 py-1 font-semibold text-amber-800 hover:bg-amber-200">
                      {eggCategory === "TABLE_EGGS"
                        ? "Table Eggs"
                        : "Hatching Eggs"}
                    </Badge>
                  )}
                  {subtype && (
                    <Badge className="bg-amber-100 px-3 py-1 font-semibold text-amber-800 hover:bg-amber-200">
                      {subtype}
                    </Badge>
                  )}
                </div>
              }
            />
          )}
          {productType === "EGG" && eggSize && (
            <DetailItem
              containerClassName="p-2"
              icon={<Weight className="size-4" />}
              label="Egg Size"
              value={
                <div className="flex items-center gap-2">
                  <Badge className="bg-amber-100 px-3 py-1 font-semibold text-amber-800 hover:bg-amber-200">
                    {EGG_SIZE_LABELS[eggSize]} ({EGG_SIZE_WEIGHTS[eggSize]})
                  </Badge>
                  <span className="text-xs text-muted-foreground">per egg</span>
                </div>
              }
            />
          )}

          <DetailItem
            containerClassName="p-2"
            icon={<Package className="size-4" />}
            label="Quantity"
            value={
              <span className="text-base font-semibold text-green-700">
                {(() => {
                  const {
                    value: qtyValue,
                    unit,
                    rawNumeric,
                  } = parseQuantity(quantity)
                  const finalUnit = unit || getUnitFor(productType)
                  return qtyValue
                    ? `${rawNumeric} ${finalUnit}`
                    : `${quantity || ""} ${finalUnit}`.trim()
                })()}
              </span>
            }
          />
          {showPriceInfo && finalTotalAmount && (
            <DetailItem
              containerClassName="p-2"
              icon={<DollarSign className="size-4" />}
              label="Total Amount"
              value={
                showDiscountUI ? (
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold line-through text-muted-foreground">
                      {formatCurrency(totalWithFullFee)}
                    </span>
                    <span className="text-lg font-bold text-emerald-700">
                      {formatCurrency(finalTotalAmount)}
                    </span>
                  </div>
                ) : (
                  <span className="text-lg font-bold text-emerald-700">
                    {formatCurrency(finalTotalAmount)}
                  </span>
                )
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
