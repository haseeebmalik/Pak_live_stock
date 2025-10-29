/* eslint-disable max-lines */
"use client"

import { useEffect, useState } from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import {
  CHICKEN_WEIGHT_RANGE_LABELS,
  EGG_CATEGORIES,
  EGG_SIZES,
  type EggCategory,
  FARM_PRODUCT_TYPES,
  type FarmProductType,
  getEggSubtypesFor,
  getSubtypesFor,
} from "@package/utils"

import type { ContractApiItem, OrderApiItem, OrderListItem } from "./types"

import { OrderCard } from "./OrderCard"
import { parseQuantity, parseWeightRange } from "./utils"

// Types moved to ./types

type OrdersFeedProps = {
  onPostBid?: (orderId: string) => void
  onViewDetails?: (orderId: string) => void
}

export function OrdersFeed({ onPostBid, onViewDetails }: OrdersFeedProps) {
  // Pakistan provinces (match dashboard create-order keys)
  const PROVINCES = [
    { value: "punjab", label: "Punjab" },
    { value: "sindh", label: "Sindh" },
    { value: "khyber-pakhtunkhwa", label: "Khyber Pakhtunkhwa" },
    { value: "balochistan", label: "Balochistan" },
  ]
  const [orders, setOrders] = useState<OrderListItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [typeFilter, setTypeFilter] = useState<
    "ALL" | "CHICKEN" | "EGG" | "MILK"
  >("ALL")
  const [modeFilter, setModeFilter] = useState<"ALL" | "Order" | "Contract">(
    "ALL"
  )
  const [eggCategoryFilter, setEggCategoryFilter] = useState<
    "ALL" | "TABLE_EGGS" | "HATCHING_EGGS"
  >("ALL")
  const [eggSubtypeFilter, setEggSubtypeFilter] = useState<"ALL" | string>(
    "ALL"
  )
  const [eggSizeFilter, setEggSizeFilter] = useState<
    "ALL" | "SMALL" | "MEDIUM" | "LARGE" | "EXTRA_LARGE"
  >("ALL")
  const [productSubtypeFilter, setProductSubtypeFilter] = useState<
    "ALL" | string
  >("ALL")
  const [weightRangeFilter, setWeightRangeFilter] = useState<"ALL" | string>(
    "ALL"
  )
  const [idQuery, setIdQuery] = useState("")
  const [debouncedId, setDebouncedId] = useState("")

  // Debounce the ID input similar to dashboard view-all orders
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedId(idQuery.trim())
    }, 3000)
    return () => clearTimeout(t)
  }, [idQuery])
  const [province, setProvince] = useState("")
  const [district, setDistrict] = useState("")

  // Fetch data from public APIs based on filters
  useEffect(() => {
    const controller = new AbortController()
    const fetchData = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams()
        if (debouncedId) {
          params.set("id", debouncedId)
        } else {
          if (typeFilter !== "ALL") params.set("productType", typeFilter)
          if (province) params.set("province", province)
          if (district) params.set("district", district)
          if (typeFilter === "EGG") {
            if (eggCategoryFilter !== "ALL")
              params.set("eggCategory", eggCategoryFilter)
            if (eggSubtypeFilter !== "ALL")
              params.set("eggSubType", eggSubtypeFilter)
            if (eggSizeFilter !== "ALL") params.set("eggSize", eggSizeFilter)
          } else {
            if (productSubtypeFilter !== "ALL")
              params.set("productSubType", productSubtypeFilter)
            if (typeFilter === "CHICKEN" && weightRangeFilter !== "ALL")
              params.set("weightRange", weightRangeFilter)
          }
        }

        const qs = params.toString()
        if (modeFilter === "Contract") {
          const res = await fetch(`/api/contracts?${qs}`, {
            signal: controller.signal,
          })
          if (!res.ok) throw new Error("Failed to load data")
          const json = await res.json()
          const mapped: OrderListItem[] = (json.contracts || []).map(
            (c: ContractApiItem) => ({
              id: c.id,
              productType: c.productType,
              productSubType: c.productSubType ?? undefined,
              eggSize: c.eggSize ?? undefined,
              eggCategory: c.eggCategory ?? undefined,
              quantity: { unit: "KG", value: Number(c.quantity ?? 0) || 0 },
              deliveryDate: c.period?.startDate ?? "",
              deliveryTimeSlot: {
                startTime: c.timeSlot?.startTime || "",
                endTime: c.timeSlot?.endTime || "",
              },
              deliveryProvince: c.deliveryProvince ?? undefined,
              deliveryDistrict: c.deliveryDistrict ?? undefined,
              deliveryTehsil: c.deliveryTehsil ?? undefined,
              mapUrl: c.deliveryLocation ?? undefined,
              pricePerUnit: c.pricePerUnit ?? undefined,
              isRecurringOrder: true,
              contractId: c.id,
              hasOwnVehicle: !!c.hasOwnVehicle,
              weightRangeInKgPerUnit: c.weightRangeInKgPerUnit
                ? {
                    min: Number(c.weightRangeInKgPerUnit.split("-")[0]),
                    max: Number(c.weightRangeInKgPerUnit.split("-")[1]),
                  }
                : undefined,
            })
          )
          setOrders(mapped)
        } else if (modeFilter === "Order") {
          const res = await fetch(`/api/orders?${qs}`, {
            signal: controller.signal,
          })
          if (!res.ok) throw new Error("Failed to load data")
          const json = await res.json()
          const mapped: OrderListItem[] = (json.orders || []).map(
            (o: OrderApiItem) => ({
              id: o.id,
              productType: o.productType,
              productSubType: o.productSubType ?? undefined,
              eggSize: o.eggSize ?? undefined,
              eggCategory: o.eggCategory ?? undefined,
              quantity: parseQuantity(o.quantity),
              deliveryDate: o.deliveryDate,
              deliveryTimeSlot: {
                startTime: o.deliveryTimeSlot?.startTime || "",
                endTime: o.deliveryTimeSlot?.endTime || "",
                timezone: o.deliveryTimeSlot?.timezone || undefined,
              },
              deliveryProvince: o.deliveryProvince ?? undefined,
              deliveryDistrict: o.deliveryDistrict ?? undefined,
              deliveryTehsil: o.deliveryTehsil ?? undefined,
              mapUrl: o.deliveryLocation ?? undefined,
              pricePerUnit: o.pricePerUnit ?? undefined,
              isRecurringOrder: !!o.isRecurringOrder,
              contractId: o.contractId ?? null,
              hasOwnVehicle: !!o.hasOwnVehicle,
              weightRangeInKgPerUnit: o.weightRangeInKgPerUnit
                ? parseWeightRange(o.weightRangeInKgPerUnit)
                : undefined,
            })
          )
          setOrders(mapped)
        } else {
          // ALL: fetch both
          const [ordersRes, contractsRes] = await Promise.all([
            fetch(`/api/orders?${qs}`, { signal: controller.signal }),
            fetch(`/api/contracts?${qs}`, { signal: controller.signal }),
          ])
          if (!ordersRes.ok || !contractsRes.ok)
            throw new Error("Failed to load data")
          const [ordersJson, contractsJson] = await Promise.all([
            ordersRes.json(),
            contractsRes.json(),
          ])
          const mappedOrders: OrderListItem[] = (ordersJson.orders || []).map(
            (o: OrderApiItem) => ({
              id: o.id,
              productType: o.productType,
              productSubType: o.productSubType ?? undefined,
              eggSize: o.eggSize ?? undefined,
              eggCategory: o.eggCategory ?? undefined,
              quantity: parseQuantity(o.quantity),
              deliveryDate: o.deliveryDate,
              deliveryTimeSlot: {
                startTime: o.deliveryTimeSlot?.startTime || "",
                endTime: o.deliveryTimeSlot?.endTime || "",
                timezone: o.deliveryTimeSlot?.timezone || undefined,
              },
              deliveryProvince: o.deliveryProvince ?? undefined,
              deliveryDistrict: o.deliveryDistrict ?? undefined,
              deliveryTehsil: o.deliveryTehsil ?? undefined,
              mapUrl: o.deliveryLocation ?? undefined,
              pricePerUnit: o.pricePerUnit ?? undefined,
              isRecurringOrder: !!o.isRecurringOrder,
              contractId: o.contractId ?? null,
              hasOwnVehicle: !!o.hasOwnVehicle,
              weightRangeInKgPerUnit: o.weightRangeInKgPerUnit
                ? parseWeightRange(o.weightRangeInKgPerUnit)
                : undefined,
            })
          )
          const mappedContracts: OrderListItem[] = (
            contractsJson.contracts || []
          ).map((c: ContractApiItem) => ({
            id: c.id,
            productType: c.productType,
            productSubType: c.productSubType ?? undefined,
            eggSize: c.eggSize ?? undefined,
            eggCategory: c.eggCategory ?? undefined,
            quantity: { unit: "KG", value: Number(c.quantity ?? 0) || 0 },
            deliveryDate: c.period?.startDate ?? "",
            deliveryTimeSlot: {
              startTime: c.timeSlot?.startTime || "",
              endTime: c.timeSlot?.endTime || "",
            },
            deliveryProvince: c.deliveryProvince ?? undefined,
            deliveryDistrict: c.deliveryDistrict ?? undefined,
            deliveryTehsil: c.deliveryTehsil ?? undefined,
            mapUrl: c.deliveryLocation ?? undefined,
            pricePerUnit: c.pricePerUnit ?? undefined,
            isRecurringOrder: true,
            contractId: c.id,
            hasOwnVehicle: !!c.hasOwnVehicle,
            weightRangeInKgPerUnit: c.weightRangeInKgPerUnit
              ? {
                  min: Number(c.weightRangeInKgPerUnit.split("-")[0]),
                  max: Number(c.weightRangeInKgPerUnit.split("-")[1]),
                }
              : undefined,
          }))
          setOrders([...mappedOrders, ...mappedContracts])
        }
      } catch (error: unknown) {
        // Ignore abort errors
        if (
          typeof error === "object" &&
          error !== null &&
          "name" in error &&
          (error as { name?: unknown }).name === "AbortError"
        ) {
          return
        }
        const message =
          typeof error === "object" &&
          error !== null &&
          "message" in error &&
          typeof (error as { message?: unknown }).message === "string"
            ? (error as { message: string }).message
            : "Something went wrong"
        setError(message)
      } finally {
        setIsLoading(false)
      }
    }

    const timeout = setTimeout(fetchData, 200)
    return () => {
      controller.abort()
      clearTimeout(timeout)
    }
  }, [
    typeFilter,
    modeFilter,
    eggCategoryFilter,
    eggSubtypeFilter,
    eggSizeFilter,
    province,
    district,
    productSubtypeFilter,
    weightRangeFilter,
    debouncedId,
  ])

  const filtered = orders.filter((o) => {
    if (typeFilter !== "ALL" && o.productType !== typeFilter) return false
    const mode = o.isRecurringOrder || !!o.contractId ? "Contract" : "Order"
    if (modeFilter !== "ALL" && mode !== modeFilter) return false
    if (typeFilter === "EGG") {
      if (eggCategoryFilter !== "ALL" && o.eggCategory !== eggCategoryFilter)
        return false
      if (eggSubtypeFilter !== "ALL" && o.productSubType !== eggSubtypeFilter)
        return false
      if (eggSizeFilter !== "ALL" && o.eggSize !== eggSizeFilter) return false
    } else if (productSubtypeFilter !== "ALL") {
      if (o.productSubType !== productSubtypeFilter) return false
    }
    return true
  })

  // Helpers moved to ./utils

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
      <div className="grid grid-cols-1 gap-3 sm:[grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        <Select
          value={typeFilter}
          onValueChange={(v) => setTypeFilter(v as typeof typeFilter)}
        >
          <SelectTrigger className="h-10">
            <SelectValue placeholder="Product type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All types</SelectItem>
            {FARM_PRODUCT_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t === "EGG" ? "Eggs" : t.charAt(0) + t.slice(1).toLowerCase()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={modeFilter}
          onValueChange={(v) => setModeFilter(v as typeof modeFilter)}
        >
          <SelectTrigger className="h-10">
            <SelectValue placeholder="Mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All modes</SelectItem>
            <SelectItem value="Order">Order</SelectItem>
            <SelectItem value="Contract">Contract</SelectItem>
          </SelectContent>
        </Select>

        {typeFilter === "EGG" && (
          <Select
            value={eggCategoryFilter}
            onValueChange={(v) =>
              setEggCategoryFilter(v as typeof eggCategoryFilter)
            }
          >
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Egg category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All categories</SelectItem>
              {EGG_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c.replace("_", " ").toLowerCase() === "table eggs"
                    ? "Table eggs"
                    : "Hatching eggs"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {typeFilter === "EGG" && (
          <Select
            value={eggSubtypeFilter}
            onValueChange={(v) =>
              setEggSubtypeFilter(v as typeof eggSubtypeFilter)
            }
          >
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Egg subtype" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All subtypes</SelectItem>
              {(eggCategoryFilter !== "ALL"
                ? getEggSubtypesFor(eggCategoryFilter as EggCategory)
                : []
              ).map((s) => (
                <SelectItem key={s} value={s}>
                  {s
                    .replaceAll("_", " ")
                    .toLowerCase()
                    .replace(/\b\w/g, (m) => m.toUpperCase())}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {typeFilter === "EGG" && (
          <Select
            value={eggSizeFilter}
            onValueChange={(v) => setEggSizeFilter(v as typeof eggSizeFilter)}
          >
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Egg size" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All sizes</SelectItem>
              {EGG_SIZES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s
                    .replace("_", " ")
                    .toLowerCase()
                    .replace(/\b\w/g, (m) => m.toUpperCase())}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Non-egg subtype selector */}
        {typeFilter !== "ALL" && typeFilter !== "EGG" && (
          <Select
            value={productSubtypeFilter}
            onValueChange={(v) =>
              setProductSubtypeFilter(v as typeof productSubtypeFilter)
            }
          >
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Subtype" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All subtypes</SelectItem>
              {getSubtypesFor(typeFilter as FarmProductType).map((s) => (
                <SelectItem key={s} value={s}>
                  {s
                    .replace("_", " ")
                    .toLowerCase()
                    .replace(/\b\w/g, (m) => m.toUpperCase())}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Chicken weight range */}
        {typeFilter === "CHICKEN" && (
          <Select
            value={weightRangeFilter}
            onValueChange={(v) =>
              setWeightRangeFilter(v as typeof weightRangeFilter)
            }
          >
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Weight range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All weights</SelectItem>
              {Object.keys(CHICKEN_WEIGHT_RANGE_LABELS).map((key) => (
                <SelectItem key={key} value={key}>
                  {
                    CHICKEN_WEIGHT_RANGE_LABELS[
                      key as keyof typeof CHICKEN_WEIGHT_RANGE_LABELS
                    ]
                  }
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Find by ID */}
        <input
          className="h-10 rounded-md border border-gray-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-orange-200 sm:col-span-2"
          placeholder="Find by ID (order or contract)"
          value={idQuery}
          onChange={(e) => setIdQuery(e.target.value)}
        />

        {/* Province */}
        <Select value={province} onValueChange={setProvince}>
          <SelectTrigger className="h-10">
            <SelectValue placeholder="Province" />
          </SelectTrigger>
          <SelectContent>
            {PROVINCES.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* District */}
        <input
          className="h-10 rounded-md border border-gray-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-orange-200"
          placeholder="District"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
        />
      </div>

      {isLoading && (
        <div className="mx-auto size-8 animate-spin rounded-full border-b-2 border-gray-900" />
      )}
      {error && <div className="text-sm text-red-600">{error}</div>}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((o) => (
          <OrderCard
            key={o.id}
            order={o}
            onPostBid={onPostBid}
            onViewDetails={onViewDetails}
          />
        ))}
      </div>
    </section>
  )
}
