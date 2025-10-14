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

import { useLocale } from "@/hooks/useLocale"
import { getSellerFarms } from "@/lib/sellerStatusAndDateUtils"

import { SellerFarmListItem } from "./SellerFarmListItem"

// Farm type filter options
const FARM_TYPE_FILTER_OPTIONS = [
  { value: "all", label: "All Types" },
  { value: "CHICKEN", label: "Chicken" },
  { value: "EGG", label: "Egg" },
  { value: "MILK", label: "Milk" },
]

// Status filter options
const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "SUSPENDED", label: "Suspended" },
]

export function SellerFarmsList() {
  const router = useRouter()
  const { locale } = useLocale()
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")

  // Get all farms
  const allFarms = getSellerFarms()

  const handleViewDetails = (farmId: string) => {
    router.push(`/${locale}/seller/farms/${farmId}`)
  }

  // Filter farms
  const filteredFarms = allFarms.filter((farm) => {
    // Type filter
    if (typeFilter !== "all" && farm.type !== typeFilter) {
      return false
    }

    // Status filter
    if (statusFilter !== "all" && farm.status !== statusFilter) {
      return false
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        farm.name.toLowerCase().includes(query) ||
        farm.type.toLowerCase().includes(query) ||
        (farm.subType && farm.subType.toLowerCase().includes(query)) ||
        (farm.location &&
          farm.location.toString().toLowerCase().includes(query))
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
              All Farms
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-10"
                placeholder="Search farms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Type Filter */}
            <Select value={typeFilter} onValueChange={setTypeFilter}>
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
            </Select>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Clear Filters */}
            <Button
              variant="outline"
              onClick={() => {
                setTypeFilter("all")
                setStatusFilter("all")
                setSearchQuery("")
              }}
            >
              Clear Filters
            </Button>
          </div>

          <div className="mt-4 text-sm text-muted-foreground">
            Showing {filteredFarms.length} of {allFarms.length} farms
          </div>
        </CardContent>
      </Card>

      {/* Farms Display */}
      {filteredFarms.length > 0 ? (
        <div className="space-y-4">
          {filteredFarms.map((farm) => (
            <SellerFarmListItem
              key={farm.id}
              averageOrderValue={farm.averageOrderValue}
              averageRating={farm.averageRating}
              capacityMode={farm.capacityMode}
              capacityUnit={farm.capacityUnit}
              capacityUtilization={farm.capacityUtilization}
              createdAt={farm.createdAt}
              currentCapacity={farm.currentCapacity}
              id={farm.id}
              isVerified={farm.isVerified}
              lastOrderDate={farm.lastOrderDate}
              location={farm.location}
              name={farm.name}
              status={farm.status}
              subType={farm.subType}
              totalCapacityDaily={farm.totalCapacityDaily}
              totalContracts={farm.totalContracts}
              totalOrders={farm.totalOrders}
              type={farm.type}
              onViewDetails={handleViewDetails}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="space-y-4 text-center">
              <div className="text-6xl">🏭</div>
              <h3 className="text-xl font-semibold">No farms found</h3>
              <p className="max-w-md text-muted-foreground">
                {allFarms.length === 0
                  ? "You haven't created any farms yet. Start by adding your first farm."
                  : "No farms match your current filters. Try adjusting your search criteria."}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
