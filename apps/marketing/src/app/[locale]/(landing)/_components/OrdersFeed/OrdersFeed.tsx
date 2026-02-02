/* eslint-disable max-lines, react/jsx-sort-props, @typescript-eslint/no-unnecessary-condition, import/order*/
"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { PROVINCES_WITH_ALL_OPTIONS } from "@package/utils"
import { useTranslation } from "react-i18next"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import {
  areOrdersOpen,
  CHICKEN_WEIGHT_RANGE_LABELS,
  // EGG_CATEGORIES,
  // EGG_SIZES,
  // type EggCategory,
  // FARM_PRODUCT_TYPES,
  type FarmProductType,
  // getEggSubtypesFor,
  getSubtypesFor,
  ORDERS_OPEN_FROM,
} from "@package/utils"

import type { OrderApiItem, OrderListItem } from "./types"

import { useInfiniteScroll } from "@/hooks/useInfiniteScroll"

import { OrderCard } from "./OrderCard"
import { parseQuantity, parseWeightRange } from "./utils"

// Types moved to ./types

// Pre-launch dummy orders shown on marketing site until orders go live
const PRELAUNCH_ORDERS: OrderListItem[] = [
  {
    id: "PL-1001",
    productType: "CHICKEN",
    productSubType: "BROILER",
    quantity: { unit: "KG", value: 1000 },
    deliveryDate: "2026-01-05",
    deliveryTimeSlot: {
      startTime: "08:00",
      endTime: "12:00",
      timezone: "Asia/Karachi",
    },
    deliveryProvince: "punjab",
    deliveryDistrict: "Lahore",
    deliveryTehsil: "Raiwind",
    pricePerUnit: "Market rate",
    isRecurringOrder: false,
    contractId: null,
    weightRangeInKgPerUnit: { min: 1, max: 2 },
    hasOwnVehicle: false,
  },
  {
    id: "PL-1002",
    productType: "CHICKEN",
    productSubType: "BROILER",
    quantity: { unit: "KG", value: 800 },
    deliveryDate: "2026-01-06",
    deliveryTimeSlot: {
      startTime: "06:00",
      endTime: "10:00",
      timezone: "Asia/Karachi",
    },
    deliveryProvince: "punjab",
    deliveryDistrict: "Faisalabad",
    deliveryTehsil: "Jaranwala",
    pricePerUnit: "Market rate",
    isRecurringOrder: false,
    contractId: null,
    weightRangeInKgPerUnit: { min: 1, max: 2 },
    hasOwnVehicle: true,
  },
  {
    id: "PL-1003",
    productType: "CHICKEN",
    productSubType: "BROILER",
    quantity: { unit: "KG", value: 1200 },
    deliveryDate: "2026-01-07",
    deliveryTimeSlot: {
      startTime: "07:00",
      endTime: "11:00",
      timezone: "Asia/Karachi",
    },
    deliveryProvince: "punjab",
    deliveryDistrict: "Rawalpindi",
    deliveryTehsil: "Rawalpindi",
    pricePerUnit: "Market rate",
    isRecurringOrder: false,
    contractId: null,
    weightRangeInKgPerUnit: { min: 2, max: 3 },
    hasOwnVehicle: false,
  },
  {
    id: "PL-1004",
    productType: "CHICKEN",
    productSubType: "BROILER",
    quantity: { unit: "KG", value: 600 },
    deliveryDate: "2026-01-08",
    deliveryTimeSlot: {
      startTime: "09:00",
      endTime: "13:00",
      timezone: "Asia/Karachi",
    },
    deliveryProvince: "sindh",
    deliveryDistrict: "Karachi",
    deliveryTehsil: "Korangi",
    pricePerUnit: "Market rate",
    isRecurringOrder: false,
    contractId: null,
    weightRangeInKgPerUnit: { min: 1, max: 2 },
    hasOwnVehicle: true,
  },
  {
    id: "PL-1005",
    productType: "CHICKEN",
    productSubType: "BROILER",
    quantity: { unit: "KG", value: 900 },
    deliveryDate: "2026-01-09",
    deliveryTimeSlot: {
      startTime: "05:00",
      endTime: "09:00",
      timezone: "Asia/Karachi",
    },
    deliveryProvince: "sindh",
    deliveryDistrict: "Hyderabad",
    deliveryTehsil: "Latifabad",
    pricePerUnit: "Market rate",
    isRecurringOrder: false,
    contractId: null,
    weightRangeInKgPerUnit: { min: 2, max: 3 },
    hasOwnVehicle: false,
  },
  {
    id: "PL-1006",
    productType: "CHICKEN",
    productSubType: "BROILER",
    quantity: { unit: "KG", value: 700 },
    deliveryDate: "2026-01-10",
    deliveryTimeSlot: {
      startTime: "08:00",
      endTime: "12:00",
      timezone: "Asia/Karachi",
    },
    deliveryProvince: "khyber-pakhtunkhwa",
    deliveryDistrict: "Peshawar",
    deliveryTehsil: "Peshawar",
    pricePerUnit: "Market rate",
    isRecurringOrder: false,
    contractId: null,
    weightRangeInKgPerUnit: { min: 1, max: 2 },
    hasOwnVehicle: true,
  },
  {
    id: "PL-1007",
    productType: "CHICKEN",
    productSubType: "BROILER",
    quantity: { unit: "KG", value: 1100 },
    deliveryDate: "2026-01-11",
    deliveryTimeSlot: {
      startTime: "06:00",
      endTime: "10:00",
      timezone: "Asia/Karachi",
    },
    deliveryProvince: "khyber-pakhtunkhwa",
    deliveryDistrict: "Mardan",
    deliveryTehsil: "Mardan",
    pricePerUnit: "Market rate",
    isRecurringOrder: false,
    contractId: null,
    weightRangeInKgPerUnit: { min: 2, max: 3 },
    hasOwnVehicle: false,
  },
  {
    id: "PL-1008",
    productType: "CHICKEN",
    productSubType: "BROILER",
    quantity: { unit: "KG", value: 500 },
    deliveryDate: "2026-01-12",
    deliveryTimeSlot: {
      startTime: "07:00",
      endTime: "11:00",
      timezone: "Asia/Karachi",
    },
    deliveryProvince: "balochistan",
    deliveryDistrict: "Quetta",
    deliveryTehsil: "Quetta",
    pricePerUnit: "Market rate",
    isRecurringOrder: false,
    contractId: null,
    weightRangeInKgPerUnit: { min: 1, max: 2 },
    hasOwnVehicle: true,
  },
  {
    id: "PL-1009",
    productType: "CHICKEN",
    productSubType: "BROILER",
    quantity: { unit: "KG", value: 950 },
    deliveryDate: "2026-01-13",
    deliveryTimeSlot: {
      startTime: "09:00",
      endTime: "13:00",
      timezone: "Asia/Karachi",
    },
    deliveryProvince: "punjab",
    deliveryDistrict: "Multan",
    deliveryTehsil: "Multan",
    pricePerUnit: "Market rate",
    isRecurringOrder: false,
    contractId: null,
    weightRangeInKgPerUnit: { min: 2, max: 3 },
    hasOwnVehicle: false,
  },
  {
    id: "PL-1010",
    productType: "CHICKEN",
    productSubType: "BROILER",
    quantity: { unit: "KG", value: 1050 },
    deliveryDate: "2026-01-14",
    deliveryTimeSlot: {
      startTime: "05:00",
      endTime: "09:00",
      timezone: "Asia/Karachi",
    },
    deliveryProvince: "sindh",
    deliveryDistrict: "Sukkur",
    deliveryTehsil: "Sukkur",
    pricePerUnit: "Market rate",
    isRecurringOrder: false,
    contractId: null,
    weightRangeInKgPerUnit: { min: 2, max: 3 },
    hasOwnVehicle: true,
  },
]

type OrdersFeedProps = {
  onPostOffer?: (orderId: string) => void
  onViewDetails?: (orderId: string) => void
  // If true, show a manual Load More button instead of auto-infinite scroll
  manualLoadMore?: boolean
}

export function OrdersFeed({
  onPostOffer,
  onViewDetails,
  manualLoadMore = false,
}: OrdersFeedProps) {
  const { t } = useTranslation("common")
  // Pakistan provinces (match dashboard create-order keys)
  // Use shared constant for consistency
  const PROVINCES = PROVINCES_WITH_ALL_OPTIONS

  // State for infinite scroll
  const [orders, setOrders] = useState<OrderListItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [hasNextPage, setHasNextPage] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [, setIsMobile] = useState(false)

  const ordersOpen = areOrdersOpen()

  // Check if we're before launch date (works in dev mode too)
  const isBeforeLaunchDate = new Date() < ORDERS_OPEN_FROM

  const formattedLaunchDate = useMemo(
    () =>
      ORDERS_OPEN_FROM.toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    []
  )

  // Detect mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  // MVP: Default to CHICKEN, type filter commented out
  // const [typeFilter, setTypeFilter] = useState<
  //   "ALL" | "CHICKEN" | "EGG" | "MILK"
  // >("CHICKEN")
  // MVP: Default to Order, mode filter commented out (contracts not supported)
  const [modeFilter] = useState<"Order" | "Contract" | "ALL">("Order")
  // const [eggCategoryFilter, setEggCategoryFilter] = useState<
  //   "ALL" | "TABLE_EGGS" | "HATCHING_EGGS"
  // >("ALL")
  // const [eggSubtypeFilter, setEggSubtypeFilter] = useState<"ALL" | string>(
  //   "ALL"
  // )
  // const [eggSizeFilter, setEggSizeFilter] = useState<
  //   "ALL" | "SMALL" | "MEDIUM" | "LARGE" | "EXTRA_LARGE"
  // >("ALL")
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

  const [province, setProvince] = useState("ALL")
  const [district, setDistrict] = useState("")
  const [debouncedDistrict, setDebouncedDistrict] = useState("")

  // Debounce the district input with same delay as ID
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedDistrict(district.trim())
    }, 3000)
    return () => clearTimeout(t)
  }, [district])

  // Create API URL with current filters
  const createApiUrl = useCallback(
    (page: number, limit: number = 10) => {
      const params = new URLSearchParams()
      params.set("page", page.toString())
      params.set("limit", limit.toString())

      if (debouncedId) {
        params.set("id", debouncedId)
      } else {
        // MVP: Always send CHICKEN as productType
        params.set("productType", "CHICKEN")
        if (province && province !== "ALL")
          params.set("deliveryProvince", province)
        if (debouncedDistrict) params.set("deliveryDistrict", debouncedDistrict)
        // MVP: Only handle CHICKEN filters, EGG filters commented out
        // if (typeFilter === "EGG") {
        //   if (eggCategoryFilter !== "ALL")
        //     params.set("category", eggCategoryFilter)
        //   if (eggSubtypeFilter !== "ALL")
        //     params.set("productSubType", eggSubtypeFilter)
        //   if (eggSizeFilter !== "ALL") params.set("eggSize", eggSizeFilter)
        // } else {
        if (productSubtypeFilter !== "ALL")
          params.set("productSubType", productSubtypeFilter)
        if (weightRangeFilter !== "ALL")
          params.set("weightRange", weightRangeFilter)
        // }
      }
      return params.toString()
    },
    [
      debouncedId,
      // MVP: typeFilter always "CHICKEN", egg filters not used
      province,
      debouncedDistrict,
      productSubtypeFilter,
      weightRangeFilter,
    ]
  )

  // Fetch data from public APIs based on filters
  const fetchData = useCallback(
    async (page: number, isLoadMore: boolean = false) => {
      if (!ordersOpen) {
        // Before launch, we only show pre-launch dummy orders and skip API calls
        return
      }
      if (isLoadMore) {
        setIsLoadingMore(true)
      } else {
        setIsLoading(true)
      }
      setError(null)

      try {
        const qs = createApiUrl(page)

        // MVP: Always use orders API, contracts not supported
        // if (modeFilter === "Contract") {
        //   // Only contracts when Contract is selected
        //   const res = await fetch(`/api/contracts?${qs}`)
        //   if (!res.ok) throw new Error("Failed to load contracts")
        //   const json = await res.json()
        //   const mapped: OrderListItem[] = (json.contracts || []).map(
        //     (c: ContractApiItem) => ({
        //       id: c.id,
        //       productType: c.productType,
        //       productSubType: c.productSubType ?? undefined,
        //       eggSize: c.eggSize ?? undefined,
        //       eggCategory: c.eggCategory ?? undefined,
        //       quantity: { unit: "KG", value: Number(c.quantity ?? 0) || 0 },
        //       deliveryDate: c.period?.startDate ?? "",
        //       deliveryTimeSlot: {
        //         startTime: c.timeSlot?.startTime || "",
        //         endTime: c.timeSlot?.endTime || "",
        //       },
        //       deliveryProvince: c.deliveryProvince ?? undefined,
        //       deliveryDistrict: c.deliveryDistrict ?? undefined,
        //       deliveryTehsil: c.deliveryTehsil ?? undefined,
        //       mapUrl: c.deliveryLocation ?? undefined,
        //       pricePerUnit: c.pricePerUnit ?? undefined,
        //       isRecurringOrder: true,
        //       contractId: c.id,
        //       hasOwnVehicle: !!c.hasOwnVehicle,
        //       weightRangeInKgPerUnit: c.weightRangeInKgPerUnit
        //         ? {
        //             min: Number(c.weightRangeInKgPerUnit.split("-")[0]),
        //             max: Number(c.weightRangeInKgPerUnit.split("-")[1]),
        //           }
        //         : undefined,
        //     })
        //   )

        //   if (isLoadMore) {
        //     setOrders((prev) => [...prev, ...mapped])
        //   } else {
        //     setOrders(mapped)
        //   }
        //   setHasNextPage(json.hasNextPage || false)
        //   setTotalCount(json.totalCount || 0)
        // } else {
        // For 'Order' and 'ALL', only call orders API
        const res = await fetch(`/api/orders?${qs}`)
        if (!res.ok) throw new Error("Failed to load orders")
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
        if (isLoadMore) {
          setOrders((prev) => [...prev, ...mapped])
        } else {
          setOrders(mapped)
        }
        setHasNextPage(json.hasNextPage || false)
        setTotalCount(json.totalCount || 0)
        // }
      } catch (error: unknown) {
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
        setIsLoadingMore(false)
      }
    },
    [createApiUrl, ordersOpen]
    // MVP: modeFilter always "Order", removed from dependencies
  )

  // Load more function for infinite scroll
  const handleLoadMore = useCallback(() => {
    if (!ordersOpen) return
    if (hasNextPage && !isLoading && !isLoadingMore) {
      const nextPage = currentPage + 1
      setCurrentPage(nextPage)
      void fetchData(nextPage, true)
    }
  }, [
    ordersOpen,
    hasNextPage,
    isLoading,
    isLoadingMore,
    currentPage,
    fetchData,
  ])

  // Reset pagination when filters change
  useEffect(() => {
    if (!ordersOpen) {
      setCurrentPage(1)
      setOrders(PRELAUNCH_ORDERS)
      setHasNextPage(false)
      setTotalCount(PRELAUNCH_ORDERS.length)
      return
    }
    setCurrentPage(1)
    setOrders([])
    setHasNextPage(true)
    setTotalCount(0)
  }, [
    // MVP: typeFilter always "CHICKEN", egg filters not used
    modeFilter,
    province,
    debouncedDistrict,
    productSubtypeFilter,
    weightRangeFilter,
    debouncedId,
    ordersOpen,
  ])

  // Initial data fetch
  useEffect(() => {
    if (!ordersOpen) return
    const timeout = setTimeout(() => {
      void fetchData(1, false)
    }, 200)
    return () => clearTimeout(timeout)
  }, [
    // MVP: typeFilter always "CHICKEN", egg filters not used
    modeFilter,
    province,
    debouncedDistrict,
    productSubtypeFilter,
    weightRangeFilter,
    debouncedId,
    fetchData,
    ordersOpen,
  ])

  // Infinite scroll hook
  const { loadMoreRef } = useInfiniteScroll({
    hasNextPage,
    isLoading: isLoadingMore,
    onLoadMore: handleLoadMore,
    threshold: 0.1,
    rootMargin: "100px",
    requireUserInteraction: true,
    pauseWhenVisibleSelector: "footer",
  })

  const filtered = orders.filter((o) => {
    // When orders are not open, show all dummy orders without filtering
    if (!ordersOpen) return true

    // MVP: Always filter by CHICKEN
    if (o.productType !== "CHICKEN") return false
    // MVP: Always filter by Order (contracts not supported)
    const mode = o.isRecurringOrder || !!o.contractId ? "Contract" : "Order"
    if (mode !== "Order") return false
    // MVP: Only handle CHICKEN filters, EGG filters commented out
    // if (typeFilter === "EGG") {
    //   if (eggCategoryFilter !== "ALL" && o.eggCategory !== eggCategoryFilter)
    //     return false
    //   if (eggSubtypeFilter !== "ALL" && o.productSubType !== eggSubtypeFilter)
    //     return false
    //   if (eggSizeFilter !== "ALL" && o.eggSize !== eggSizeFilter) return false
    // } else
    if (productSubtypeFilter !== "ALL") {
      if (o.productSubType !== productSubtypeFilter) return false
    }
    return true
  })

  return (
    <section id="orders-list-section" className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {t("marketing.orders.heading")}
          </h2>
          <p className="text-muted-foreground">
            {t("marketing.orders.subheading")}
          </p>
        </div>
      </div>

      {/* Launch notification banner */}
      {isBeforeLaunchDate && (
        <div className="rounded-lg border border-orange-200 bg-orange-50/50 px-4 py-3 text-sm text-orange-900 shadow-sm">
          <div className="flex items-center justify-center gap-2">
            <span className="font-semibold">
              {t("marketing.orders.openingOn", { date: formattedLaunchDate })}
            </span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 sm:[grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        {/* MVP: Type filter commented out, defaulting to CHICKEN */}
        {/* <Select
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
        </Select> */}

        {/* MVP: Mode filter commented out, defaulting to Order (contracts not supported) */}
        {/* <Select
          value={modeFilter}
          onValueChange={(v) => setModeFilter(v as typeof modeFilter)}
        >
          <SelectTrigger className="h-10">
            <SelectValue placeholder="Mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Order">Order</SelectItem>
            <SelectItem value="Contract">Contract</SelectItem>
            <SelectItem value="ALL">All modes</SelectItem>
          </SelectContent>
        </Select> */}

        {/* MVP: EGG filters commented out, only showing CHICKEN filters */}
        {/* {typeFilter === "EGG" && (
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
        )} */}

        {/* MVP: Non-egg subtype selector - only for CHICKEN now */}
        {/* {typeFilter !== "ALL" && typeFilter !== "EGG" && ( */}
        <Select
          disabled={!ordersOpen}
          value={productSubtypeFilter}
          onValueChange={(v) =>
            setProductSubtypeFilter(v as typeof productSubtypeFilter)
          }
        >
          <SelectTrigger className="h-10">
            <SelectValue placeholder={t("marketing.orders.filters.subtype")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">
              {t("marketing.orders.filters.allSubtypes")}
            </SelectItem>
            {getSubtypesFor("CHICKEN" as FarmProductType).map((s) => (
              <SelectItem key={s} value={s}>
                {t(`marketing.orders.subtypes.${s.toLowerCase()}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {/* )} */}

        {/* MVP: Chicken weight range - always shown since type is CHICKEN */}
        <Select
          disabled={!ordersOpen}
          value={weightRangeFilter}
          onValueChange={(v) =>
            setWeightRangeFilter(v as typeof weightRangeFilter)
          }
        >
          <SelectTrigger className="h-10">
            <SelectValue
              placeholder={t("marketing.orders.filters.weightRange")}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">
              {t("marketing.orders.filters.allWeights")}
            </SelectItem>
            {Object.keys(CHICKEN_WEIGHT_RANGE_LABELS).map((key) => (
              <SelectItem key={key} value={key}>
                {t(`marketing.orders.weightRangeLabels.${key}`, {
                  defaultValue:
                    CHICKEN_WEIGHT_RANGE_LABELS[
                      key as keyof typeof CHICKEN_WEIGHT_RANGE_LABELS
                    ],
                })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Find by ID */}
        <input
          className="h-10 rounded-md border border-gray-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-orange-200 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-50 sm:col-span-2"
          disabled={!ordersOpen}
          placeholder={t("marketing.orders.filters.orderId")}
          value={idQuery}
          onChange={(e) => setIdQuery(e.target.value)}
        />

        {/* Province */}
        <Select
          disabled={!ordersOpen}
          value={province}
          onValueChange={setProvince}
        >
          <SelectTrigger className="h-10">
            <SelectValue placeholder={t("marketing.orders.filters.province")} />
          </SelectTrigger>
          <SelectContent>
            {PROVINCES.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.value === "ALL"
                  ? t("marketing.orders.provinces.all")
                  : t(`marketing.orders.provinces.${p.value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* District */}
        <input
          className="h-10 rounded-md border border-gray-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-orange-200 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-50"
          disabled={!ordersOpen}
          placeholder={t("marketing.orders.filters.district")}
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
        />
      </div>

      {isLoading && (
        <div className="flex justify-center py-8">
          <div className="mx-auto size-8 animate-spin rounded-full border-b-2 border-gray-900" />
        </div>
      )}
      {error && (
        <div className="py-4 text-center text-sm text-red-600">{error}</div>
      )}

      {!isLoading && filtered.length === 0 && !error && (
        <div className="py-8 text-center text-gray-500">
          {t("marketing.orders.empty")}
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <>
          {/* Hide footer on mobile while more records remain */}
          <style global jsx>{`
            @media (max-width: 767px) {
              footer {
                display: ${hasNextPage ? "none" : "block"} !important;
              }
            }
          `}</style>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((o) => (
              <OrderCard
                key={o.id}
                isActionsDisabled={!ordersOpen}
                order={o}
                onPostOffer={onPostOffer}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>

          {/* Load more UI */}
          <div ref={manualLoadMore ? undefined : loadMoreRef} className="py-4">
            {isLoadingMore && (
              <div className="flex justify-center">
                <div className="mx-auto size-6 animate-spin rounded-full border-b-2 border-gray-900" />
              </div>
            )}
            {!hasNextPage && filtered.length > 0 && (
              <div className="py-4 text-center text-gray-500">
                {t("marketing.orders.endOfList")}{" "}
                {totalCount > 0 &&
                  t("marketing.orders.showingCount", {
                    shown: orders.length,
                    total: totalCount,
                  })}
              </div>
            )}
            {manualLoadMore && hasNextPage && !isLoadingMore && (
              <div className="flex justify-center">
                <button
                  className="rounded-md bg-orange-500 px-6 py-2 text-white transition-colors hover:bg-orange-600"
                  onClick={handleLoadMore}
                >
                  {t("marketing.orders.loadMore")}
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}
