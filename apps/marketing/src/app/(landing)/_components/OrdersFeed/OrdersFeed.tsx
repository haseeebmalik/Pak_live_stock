"use client"

import { useMemo, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card } from "@package/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { MapPin, Send } from "lucide-react"

// Aligned with prisma Order fields (subset used for UI)
type MockOrder = {
  id: string
  productType: "CHICKEN" | "EGG" | "MILK"
  productSubType?: string
  eggSize?: "SMALL" | "MEDIUM" | "LARGE" | "EXTRA_LARGE"
  eggCategory?: "TABLE_EGGS" | "HATCHING_EGGS"
  eggSubtype?:
    | "DESI"
    | "POULTRY_LAYER"
    | "GOLDEN"
    | "FERTILE_LAYER_EGG"
    | "FERTILE_BROILER_EGG"
  quantity: { unit: "KG" | "DOZEN" | "LITER"; value: number }
  deliveryDate: string // ISO
  deliveryTimeSlot: { startTime: string; endTime: string; timezone: string }
  deliveryLocation: { fullAddress: string }
  pricePerUnit?: string
  isRecurringOrder: boolean
  contractId?: string | null
  weightRangeInKgPerUnit?: { min: number; max: number }
}

type OrdersFeedProps = {
  onPostBid?: (orderId: string) => void
  onViewDetails?: (orderId: string) => void
}

export function OrdersFeed({ onPostBid, onViewDetails }: OrdersFeedProps) {
  const orders = useMemo<MockOrder[]>(
    () => [
      {
        id: "ord_1001",
        productType: "CHICKEN",
        productSubType: "BROILER",
        quantity: { unit: "KG", value: 1200 },
        deliveryDate: "2025-10-22",
        deliveryTimeSlot: {
          startTime: "08:00",
          endTime: "10:00",
          timezone: "PKT",
        },
        deliveryLocation: { fullAddress: "Johar Town, Lahore" },
        pricePerUnit: undefined,
        isRecurringOrder: false,
        contractId: null,
        weightRangeInKgPerUnit: { min: 1.6, max: 1.8 },
      },
      {
        id: "ord_1002",
        productType: "EGG",
        eggSize: "MEDIUM",
        quantity: { unit: "DOZEN", value: 400 },
        deliveryDate: "2025-10-23",
        deliveryTimeSlot: {
          startTime: "09:00",
          endTime: "11:00",
          timezone: "PKT",
        },
        deliveryLocation: { fullAddress: "Saddar, Karachi" },
        pricePerUnit: undefined,
        isRecurringOrder: true,
        contractId: "con_1",
        eggCategory: "TABLE_EGGS",
        eggSubtype: "DESI",
      },
      {
        id: "ord_1003",
        productType: "MILK",
        quantity: { unit: "LITER", value: 2500 },
        deliveryDate: "2025-10-25",
        deliveryTimeSlot: {
          startTime: "07:00",
          endTime: "09:00",
          timezone: "PKT",
        },
        deliveryLocation: { fullAddress: "Gulberg, Islamabad" },
        pricePerUnit: undefined,
        isRecurringOrder: true,
        contractId: "con_2",
        productSubType: "BUFFALO",
      },
    ],
    []
  )

  const [typeFilter, setTypeFilter] = useState<
    "ALL" | "CHICKEN" | "EGG" | "MILK"
  >("ALL")
  const [modeFilter, setModeFilter] = useState<"ALL" | "Order" | "Contract">(
    "ALL"
  )
  const [eggCategoryFilter, setEggCategoryFilter] = useState<
    "ALL" | "TABLE_EGGS" | "HATCHING_EGGS"
  >("ALL")
  const [eggSubtypeFilter, setEggSubtypeFilter] = useState<
    | "ALL"
    | "DESI"
    | "POULTRY_LAYER"
    | "GOLDEN"
    | "FERTILE_LAYER_EGG"
    | "FERTILE_BROILER_EGG"
  >("ALL")
  const [eggSizeFilter, setEggSizeFilter] = useState<
    "ALL" | "SMALL" | "MEDIUM" | "LARGE" | "EXTRA_LARGE"
  >("ALL")

  const filtered = orders.filter((o) => {
    if (typeFilter !== "ALL" && o.productType !== typeFilter) return false
    const mode = o.isRecurringOrder || !!o.contractId ? "Contract" : "Order"
    if (modeFilter !== "ALL" && mode !== modeFilter) return false
    if (typeFilter === "EGG") {
      if (eggCategoryFilter !== "ALL" && o.eggCategory !== eggCategoryFilter)
        return false
      if (eggSubtypeFilter !== "ALL" && o.eggSubtype !== eggSubtypeFilter)
        return false
      if (eggSizeFilter !== "ALL" && o.eggSize !== eggSizeFilter) return false
    }
    return true
  })

  const formatQuantity = (q: MockOrder["quantity"]) => {
    const value = new Intl.NumberFormat("en-US").format(q.value)
    if (q.unit === "KG") return `${value} kg`
    if (q.unit === "DOZEN") return `${value} dozen`
    return `${value} liters`
  }

  const isContractOrder = (o: MockOrder) => o.isRecurringOrder || !!o.contractId

  const formatDate = (date: Date) => {
    const month = (date.getUTCMonth() + 1).toString()
    const day = date.getUTCDate().toString()
    const year = date.getUTCFullYear()
    return `${month}/${day}/${year}`
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":")
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? "PM" : "AM"
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minutes}${ampm}`
  }

  const formatPeriod = (o: MockOrder) => {
    if (isContractOrder(o)) {
      const startDate = new Date(`${o.deliveryDate}T00:00:00Z`)
      const endDate = new Date(`${o.deliveryDate}T00:00:00Z`)
      endDate.setUTCDate(endDate.getUTCDate() + 30)
      return `${formatDate(startDate)} - ${formatDate(endDate)}`
    }
    const dt = new Date(`${o.deliveryDate}T00:00:00Z`)
    return formatDate(dt)
  }

  const formatTimeSlot = (o: MockOrder) => {
    const startTime = formatTime(o.deliveryTimeSlot.startTime)
    const endTime = formatTime(o.deliveryTimeSlot.endTime)
    return `${startTime}-${endTime}${isContractOrder(o) ? "" : ` ${o.deliveryTimeSlot.timezone}`}`
  }

  const formatQuantityWithFrequency = (o: MockOrder) => {
    const qty = formatQuantity(o.quantity)
    return isContractOrder(o) ? `${qty} / order` : qty
  }

  const getProductTitle = (o: MockOrder) => {
    if (o.productType === "CHICKEN") {
      return `Chicken${o.productSubType ? ` • ${o.productSubType}` : ""}`
    }
    if (o.productType === "EGG") {
      return `Eggs${o.eggSize ? ` • ${o.eggSize}` : ""}`
    }
    return `Milk${o.productSubType ? ` • ${o.productSubType}` : ""}`
  }

  const getProductIcon = (productType: MockOrder["productType"]) => {
    if (productType === "CHICKEN") {
      return (
        <div className="flex size-5 items-center justify-center text-lg font-bold">
          🐔
        </div>
      )
    }
    if (productType === "EGG") {
      return (
        <div className="flex size-5 items-center justify-center text-lg font-bold">
          🥚
        </div>
      )
    }
    return (
      <div className="flex size-5 items-center justify-center text-lg font-bold">
        🥛
      </div>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Latest buyer orders
          </h2>
          <p className="text-muted-foreground">
            Post competitive bids to win deals.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        <Select
          value={typeFilter}
          onValueChange={(v) => setTypeFilter(v as typeof typeFilter)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Product type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All types</SelectItem>
            <SelectItem value="CHICKEN">Chicken</SelectItem>
            <SelectItem value="EGG">Eggs</SelectItem>
            <SelectItem value="MILK">Milk</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={modeFilter}
          onValueChange={(v) => setModeFilter(v as typeof modeFilter)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All modes</SelectItem>
            <SelectItem value="Order">Order</SelectItem>
            <SelectItem value="Contract">Contract</SelectItem>
          </SelectContent>
        </Select>

        <Select
          disabled={typeFilter !== "EGG"}
          value={eggCategoryFilter}
          onValueChange={(v) =>
            setEggCategoryFilter(v as typeof eggCategoryFilter)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Egg category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All categories</SelectItem>
            <SelectItem value="TABLE_EGGS">Table eggs</SelectItem>
            <SelectItem value="HATCHING_EGGS">Hatching eggs</SelectItem>
          </SelectContent>
        </Select>

        <Select
          disabled={typeFilter !== "EGG"}
          value={eggSubtypeFilter}
          onValueChange={(v) =>
            setEggSubtypeFilter(v as typeof eggSubtypeFilter)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Egg subtype" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All subtypes</SelectItem>
            <SelectItem value="DESI">Desi</SelectItem>
            <SelectItem value="POULTRY_LAYER">Poultry layer</SelectItem>
            <SelectItem value="GOLDEN">Golden</SelectItem>
            <SelectItem value="FERTILE_LAYER_EGG">Fertile layer egg</SelectItem>
            <SelectItem value="FERTILE_BROILER_EGG">
              Fertile broiler egg
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          disabled={typeFilter !== "EGG"}
          value={eggSizeFilter}
          onValueChange={(v) => setEggSizeFilter(v as typeof eggSizeFilter)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Egg size" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All sizes</SelectItem>
            <SelectItem value="SMALL">Small</SelectItem>
            <SelectItem value="MEDIUM">Medium</SelectItem>
            <SelectItem value="LARGE">Large</SelectItem>
            <SelectItem value="EXTRA_LARGE">Extra large</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((o) => (
          <Card
            key={o.id}
            className="group overflow-hidden border-0 bg-white shadow-sm ring-1 ring-gray-200/60 transition-all duration-200 hover:shadow-md hover:ring-gray-300/60"
          >
            {/* Header with product info and quantity */}
            <div className="border-b border-gray-100 bg-gray-50/50 px-6 py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-orange-100 text-orange-600 shadow-sm">
                    {getProductIcon(o.productType)}
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {getProductTitle(o)}
                    </h3>
                    <div className="text-lg font-semibold text-gray-900">
                      {formatQuantityWithFrequency(o)}
                    </div>
                  </div>
                </div>
                {/* Top-row: only show mode badge (Contract/One-time) */}
                <div className="flex items-center gap-2">
                  {o.isRecurringOrder || !!o.contractId ? (
                    <Badge className="border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-xs leading-tight text-emerald-700">
                      Contract
                    </Badge>
                  ) : (
                    <Badge
                      className="border-gray-300 px-2.5 py-0.5 text-xs leading-tight text-gray-700"
                      variant="outline"
                    >
                      One-time
                    </Badge>
                  )}
                </div>
              </div>
              {/* Second row: auxiliary tags moved below to avoid congestion - Fixed height container */}
              <div className="mt-2 flex min-h-[28px] flex-wrap items-center gap-2">
                {o.productType === "CHICKEN" && o.weightRangeInKgPerUnit && (
                  <Badge
                    className="border-gray-200 bg-gray-50 text-xs text-gray-700"
                    variant="outline"
                  >
                    {o.weightRangeInKgPerUnit.min}–
                    {o.weightRangeInKgPerUnit.max} kg/chick
                  </Badge>
                )}
                {o.productType === "EGG" && o.eggCategory && (
                  <Badge
                    className="border-blue-200 bg-blue-100 text-xs text-blue-700"
                    variant="secondary"
                  >
                    {o.eggCategory}
                  </Badge>
                )}
                {o.productType === "EGG" && o.eggSubtype && (
                  <Badge
                    className="border-amber-200 bg-amber-50 text-xs text-amber-700"
                    variant="outline"
                  >
                    {o.eggSubtype}
                  </Badge>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="space-y-4 p-6">
              {/* Delivery info */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-2 text-sm text-gray-600 sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-700">Period:</span>
                    <span>{formatPeriod(o)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-700">Slot:</span>
                    <span>{formatTimeSlot(o)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="size-4 text-gray-400" />
                  <span className="truncate">
                    {o.deliveryLocation.fullAddress}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 pt-2">
                <Button
                  className="flex-1 border-orange-200 bg-orange-50 font-medium text-orange-700 shadow-sm transition-all duration-200 hover:border-orange-300 hover:bg-orange-100 hover:text-orange-800"
                  variant="outline"
                  onClick={() => onPostBid?.(o.id)}
                >
                  <Send className="mr-2 size-4" />
                  Post a bid
                </Button>
                <Button
                  className="flex-1 border-gray-300 text-gray-700 transition-all duration-200 hover:border-gray-400 hover:bg-gray-50"
                  variant="outline"
                  onClick={() => onViewDetails?.(o.id)}
                >
                  View details
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  )
}
