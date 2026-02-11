import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  type ChickenWeightRange,
  EGG_SIZE_LABELS,
  EGG_SIZE_WEIGHTS,
  type EggSize,
  formatCurrency,
  getUnitFor,
  normalizeQuantityToProperUnits,
  parseQuantity,
} from "@package/utils"
import { DollarSign, Droplets, Hash, Package, Tag, Weight } from "lucide-react"
import { useTranslation } from "react-i18next"

import type { $Enums } from "@package/db"

import { shouldShowPriceInfo } from "@/lib/buyerStatusAndDateUtils/orderUtils"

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
  const { t } = useTranslation("orderDetail")
  const computePricePerUnit = (): { label: string; value?: number } => {
    const { value: qtyValue, unit: qtyUnit } = parseQuantity(quantity)
    const normalizedQuantity = normalizeQuantityToProperUnits(productType, {
      value: qtyValue,
      unit: qtyUnit,
    })
    const unit = getUnitFor(productType)
    if (pricePerUnit && Number.isFinite(pricePerUnit)) {
      return { label: unit, value: pricePerUnit }
    }
    const total = Number(String(totalAmount).replace(/[^0-9.-]/g, ""))
    if (normalizedQuantity.value > 0 && Number.isFinite(total)) {
      return {
        label: unit,
        value: Math.round(total / normalizedQuantity.value),
      }
    }
    return { label: unit, value: undefined }
  }

  const { label, value } = computePricePerUnit()
  const showPriceInfo = shouldShowPriceInfo(status, expiresAt)

  // Calculate total amount including buyer service fee
  const calculateTotalWithFee = (): string => {
    const baseTotal = Number(String(totalAmount).replace(/[^0-9.-]/g, "")) || 0
    const serviceFee =
      buyerServiceFee && Number.isFinite(buyerServiceFee) ? buyerServiceFee : 0
    const totalWithFee = baseTotal + serviceFee
    return totalWithFee.toString()
  }

  const finalTotalAmount = calculateTotalWithFee()

  // Normalize quantity display to proper units; ensure unit is always shown (e.g. kg, dozen, liter)
  const { value: qtyValue, unit: qtyUnit } = parseQuantity(quantity)
  const normalizedQuantity = normalizeQuantityToProperUnits(productType, {
    value: qtyValue,
    unit: qtyUnit,
  })
  const displayUnit = normalizedQuantity.unit || getUnitFor(productType)
  const displayQuantity = `${normalizedQuantity.value} ${displayUnit}`

  // Normalize subtype for translation key (e.g. "Broiler" -> "BROILER")
  const subtypeKey = subtype
    ? String(subtype).toUpperCase().replace(/\s+/g, "_")
    : ""
  const displaySubtype = subtypeKey
    ? t(`productDetails.subtypes.${subtypeKey}`, { defaultValue: subtype })
    : subtype

  return (
    <Card className="h-full border-l-4 border-l-blue-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50 py-4">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-blue-900">
          <div className="rounded-full bg-blue-100 p-2">
            <Package className="size-6 text-blue-600" />
          </div>
          {t("productDetails.title")}
        </CardTitle>
        <p className="ml-11 text-sm text-blue-700/80">
          {t("productDetails.description")}
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem
            containerClassName="p-2"
            icon={<Droplets className="size-4" />}
            label={t("productDetails.productType")}
            value={
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-100 px-3 py-1 font-semibold text-blue-800 hover:bg-blue-200">
                  {t(`productDetails.productTypes.${productType}`, {
                    defaultValue: productType,
                  })}
                </Badge>
              </div>
            }
          />
          {productType !== "EGG" && (
            <DetailItem
              containerClassName="p-2"
              icon={<Hash className="size-4" />}
              label={t("productDetails.subtype")}
              value={
                <div className="flex items-center gap-2">
                  <Badge className="bg-indigo-100 px-3 py-1 font-semibold text-indigo-800 hover:bg-indigo-200">
                    {displaySubtype}
                  </Badge>
                </div>
              }
            />
          )}
          {productType === "CHICKEN" && weightRangeInKgPerUnit && (
            <DetailItem
              containerClassName="p-2"
              icon={<Weight className="size-4" />}
              label={t("productDetails.weightRangePerChick")}
              value={
                <div className="flex items-center gap-2">
                  <Badge className="bg-orange-100 px-3 py-1 font-semibold text-orange-800 hover:bg-orange-200">
                    <span dir="ltr">{weightRangeInKgPerUnit}</span>
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {t("productDetails.perChick")}
                  </span>
                </div>
              }
            />
          )}
          {productType === "EGG" && (eggCategory || subtype) && (
            <DetailItem
              containerClassName="p-2"
              icon={<Package className="size-4" />}
              label={t("productDetails.eggCategorySubtype")}
              value={
                <div className="flex items-center gap-2">
                  {eggCategory && (
                    <Badge className="bg-amber-100 px-3 py-1 font-semibold text-amber-800 hover:bg-amber-200">
                      {eggCategory === "TABLE_EGGS"
                        ? t("productDetails.tableEggs")
                        : t("productDetails.hatchingEggs")}
                    </Badge>
                  )}
                  {subtype && (
                    <Badge className="bg-amber-100 px-3 py-1 font-semibold text-amber-800 hover:bg-amber-200">
                      {displaySubtype}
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
              label={t("productDetails.eggSize")}
              value={
                <div className="flex items-center gap-2">
                  <Badge className="bg-amber-100 px-3 py-1 font-semibold text-amber-800 hover:bg-amber-200">
                    {EGG_SIZE_LABELS[eggSize]} ({EGG_SIZE_WEIGHTS[eggSize]})
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {t("productDetails.perEgg")}
                  </span>
                </div>
              }
            />
          )}
          <DetailItem
            containerClassName="p-2"
            icon={<Package className="size-4" />}
            label={t("productDetails.quantityWithUnit", { unit: displayUnit })}
            value={
              <span className="text-base font-semibold text-green-700">
                {displayQuantity}
              </span>
            }
          />
          {showPriceInfo && finalTotalAmount && (
            <DetailItem
              containerClassName="p-2"
              icon={<DollarSign className="size-4" />}
              label={t("productDetails.totalAmount")}
              value={
                <span className="text-lg font-bold text-emerald-700">
                  {formatCurrency(finalTotalAmount)}
                </span>
              }
            />
          )}
          {showPriceInfo && value && (
            <DetailItem
              containerClassName="p-2"
              icon={<Tag className="size-4" />}
              label={t("productDetails.pricePerUnit", {
                unit: label || "unit",
              })}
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
