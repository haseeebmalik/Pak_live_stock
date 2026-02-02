/* eslint-disable react/jsx-sort-props */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Filter, Search } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"

import { SellerFarmListItem } from "./SellerFarmListItem"

// Farm type filter options - Commented out for MVP (defaulting to CHICKEN)
// const FARM_TYPE_FILTER_OPTIONS = [
//   { value: "all", label: "All Types" },
//   { value: "CHICKEN", label: "Chicken" },
//   { value: "EGG", label: "Egg" },
//   { value: "MILK", label: "Milk" },
// ]

// Status filter option values (labels come from farms locale for Urdu spelling)
const STATUS_FILTER_OPTIONS = [
  { value: "all" },
  { value: "ACTIVE" },
  { value: "INACTIVE" },
  { value: "SUSPENDED" },
]

export function SellerFarmsList() {
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("farms")
  // const [typeFilter, setTypeFilter] = useState<string>("all") // Commented out for MVP - always CHICKEN
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")

  // Get farms using tRPC - always filter by CHICKEN for MVP
  const {
    data: allFarms = [],
    isLoading,
    error,
  } = api.farm.getMyFarms.useQuery({
    productType: "CHICKEN", // Always CHICKEN for MVP
  })

  const handleViewDetails = (farmId: string) => {
    router.push(`/${locale}/seller/farms/${farmId}`)
  }

  // Show loading state
  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="space-y-4 text-center">
            <div className="text-6xl">⏳</div>
            <h3 className="text-xl font-semibold">{t("loadingTitle")}</h3>
            <p className="text-muted-foreground">{t("loadingDescription")}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Show error state
  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="space-y-4 text-center">
            <div className="text-6xl">❌</div>
            <h3 className="text-xl font-semibold">{t("errorTitle")}</h3>
            <p className="text-muted-foreground">{error.message}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Filter farms - product type is already filtered by API (CHICKEN only for MVP)
  const filteredFarms = allFarms.filter((farm) => {
    // Type filter - Commented out for MVP (always CHICKEN)
    // if (typeFilter !== "all" && farm.type !== typeFilter) {
    //   return false
    // }

    // Status filter
    if (statusFilter !== "all" && farm.farmStatus !== statusFilter) {
      return false
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        farm.name.toLowerCase().includes(query) ||
        farm.type.toLowerCase().includes(query) ||
        (farm.subType && farm.subType.toLowerCase().includes(query)) ||
        (farm.location && farm.location.toLowerCase().includes(query))
      )
    }

    return true
  })

  return (
    <div className="space-y-6">
      {/* Header with Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Filter className="size-5" />
              {t("allFarms")}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-10"
                placeholder={t("searchPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Type Filter - Commented out for MVP (defaulting to CHICKEN) */}
            {/* TODO: Uncomment this when ready to support multiple product types */}
            {/* <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                {FARM_TYPE_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select> */}

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder={t("filterByStatus")} />
              </SelectTrigger>
              <SelectContent>
                {STATUS_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.value === "all"
                      ? t("allStatus")
                      : t(`status.${option.value}`, {
                          defaultValue: option.value,
                        })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Clear Filters */}
            <Button
              variant="outline"
              onClick={() => {
                // setTypeFilter("all") // Commented out for MVP
                setStatusFilter("all")
                setSearchQuery("")
              }}
            >
              {t("clearFilters")}
            </Button>
          </div>

          <div className="mt-4 text-sm text-muted-foreground">
            {t("showingCount", {
              filtered: filteredFarms.length,
              total: allFarms.length,
            })}
          </div>
        </CardContent>
      </Card>

      {/* Farms Display */}
      {filteredFarms.length > 0 ? (
        <div className="space-y-4">
          {filteredFarms.map((farm) => (
            <SellerFarmListItem
              key={farm.id}
              capacityMode={farm.capacityMode}
              capacityUnit={farm.capacityUnit}
              capacityUtilization={farm.capacityUtilization}
              createdAt={farm.createdAt.toISOString()}
              currentCapacity={
                farm.capacityMode === "PER_DAY"
                  ? Number(farm.availableDailyCapacity)
                  : Number(farm.availableSellingCapacity)
              }
              id={farm.id}
              isVerified={farm.farmStatus === "ACTIVE"} // TODO: Add proper verification field
              lastOrderDate={
                (
                  farm as typeof farm & { orders?: Array<{ createdAt: Date }> }
                ).orders?.[0]?.createdAt?.toISOString() || null
              }
              location={{
                fullAddress: farm.location,
                province: farm.province,
                district: farm.district,
                tehsil: farm.tehsil,
              }}
              name={farm.name}
              onViewDetails={handleViewDetails}
              status={farm.farmStatus}
              subType={farm.subType}
              totalCapacityDaily={
                farm.totalDailyCapacity ? Number(farm.totalDailyCapacity) : null
              }
              // totalCompletedContracts - Commented out for MVP (contracts not included in MVP)
              // TODO: Uncomment when ready to support contracts
              // totalCompletedContracts={(farm as typeof farm & { _count?: { contracts?: number } })._count?.contracts || 0}
              totalCompletedContracts={0} // Placeholder for MVP - contracts not included
              totalCompletedOrders={
                (farm as typeof farm & { _count?: { orders?: number } })._count
                  ?.orders || 0
              }
              type={farm.type}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="space-y-4 text-center">
              <div className="text-6xl">🏭</div>
              <h3 className="text-xl font-semibold">{t("noFarmsTitle")}</h3>
              <p className="max-w-md text-muted-foreground">
                {allFarms.length === 0 ? t("noFarmsYet") : t("noFarmsFiltered")}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
