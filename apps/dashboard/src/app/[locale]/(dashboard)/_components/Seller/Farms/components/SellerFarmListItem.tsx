/* eslint-disable import/order, sort-imports, no-nested-ternary, @typescript-eslint/no-unnecessary-condition */
"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Progress } from "@package/ui/progress"
import { Calendar, MapPin, Package } from "lucide-react"

import type { $Enums } from "@prisma/client"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

import { SimpleCapacityDialog } from "./SimpleCapacityDialog"

type LocationJson = {
  fullAddress?: string
  city?: string
  province?: string
  district?: string
  tehsil?: string
  [key: string]: unknown
}

interface SellerFarmListItemProps {
  id: string
  name: string
  type: $Enums.FarmType
  subType: string | null
  isVerified: boolean
  // Updated capacity fields based on schema
  capacityMode: "PER_DAY" | "ONE_TIME"
  capacityUnit: "KG" | "DOZEN" | "LITER"
  currentCapacity: number // Decimal from schema
  totalCapacityDaily?: number | null // For PER_DAY farms only
  totalCompletedOrders: number
  // totalCompletedContracts - Commented out for MVP (contracts not included in MVP)
  // TODO: Uncomment when ready to support contracts
  totalCompletedContracts: number
  location: LocationJson | null
  createdAt: string
  status: string
  // Additional fields passed from parent
  capacityUtilization: number
  lastOrderDate: string | null
  onViewDetails?: (farmId: string) => void
}

export function SellerFarmListItem({
  id,
  name,
  type,
  subType,
  capacityMode,
  capacityUnit,
  currentCapacity,
  totalCapacityDaily,
  totalCompletedOrders,
  // totalCompletedContracts,
  location,
  createdAt,
  status,
  lastOrderDate,
  onViewDetails,
}: SellerFarmListItemProps) {
  const { t } = useTranslation("farms")
  const [showAddCapacityDialog, setShowAddCapacityDialog] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const highlightTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Check if this farm should be scrolled to
  useEffect(() => {
    const scrollToFarmId = localStorage.getItem(
      "pak-livestock-scroll-to-farm-id"
    )
    if (scrollToFarmId === id && cardRef.current) {
      // Small delay to ensure the card is rendered and page is loaded
      const scrollTimeout = setTimeout(() => {
        if (cardRef.current) {
          cardRef.current.scrollIntoView({
            behavior: "smooth",
            block: "center",
          })

          // Add a highlight effect with transition
          cardRef.current.classList.add(
            "ring-4",
            "ring-orange-500",
            "ring-offset-2",
            "transition-all",
            "duration-300"
          )

          // Remove highlight after animation
          highlightTimeoutRef.current = setTimeout(() => {
            if (cardRef.current) {
              cardRef.current.classList.remove(
                "ring-4",
                "ring-orange-500",
                "ring-offset-2"
              )
            }
          }, 2000)

          // Clear the scroll target
          localStorage.removeItem("pak-livestock-scroll-to-farm-id")
        }
      }, 300)

      return () => {
        clearTimeout(scrollTimeout)
        if (highlightTimeoutRef.current) {
          clearTimeout(highlightTimeoutRef.current)
        }
      }
    }
  }, [id])
  // Helper function to format capacity display - show full amount (no k/M abbreviation)
  const formatCapacity = (capacity: number, unit: "KG" | "DOZEN" | "LITER") => {
    const fullAmount =
      Number.isInteger(capacity) || capacity === Math.round(capacity)
        ? capacity.toString()
        : Number(capacity)
            .toFixed(2)
            .replace(/\.?0+$/, "")

    switch (unit) {
      case "LITER":
        return `${fullAmount} L`
      case "DOZEN":
        return `${fullAmount} dozen`
      case "KG":
        return `${fullAmount} kg`
      default:
        return `${fullAmount} ${unit}`
    }
  }

  // Helper function to get capacity labels and remaining percentage
  const getCapacityInfo = () => {
    if (capacityMode === "PER_DAY") {
      // For milk and eggs: calculate actual remaining percentage from current vs total
      let remainingPercentage = 0
      if (totalCapacityDaily && totalCapacityDaily > 0) {
        remainingPercentage = (currentCapacity / totalCapacityDaily) * 100
      }

      return {
        label: t("dailyCapacity"),
        current: formatCapacity(currentCapacity, capacityUnit),
        total: totalCapacityDaily
          ? formatCapacity(totalCapacityDaily, capacityUnit)
          : null,
        remainingPercentage,
        remainingLabel: `${remainingPercentage.toFixed(0)}% ${t("remaining")}`,
        showProgressBar: true,
      }
    } else {
      // For chicken: show available stock (no percentage, no progress bar)
      return {
        // label: "Available Stock",
        current: formatCapacity(currentCapacity, capacityUnit),
        total: null,
        remainingPercentage: null,
        remainingLabel: null,
        showProgressBar: false,
      }
    }
  }

  // Helper function to get location display with tehsil, district, province
  const getLocationDisplayWithDetails = (location: LocationJson | null) => {
    if (!location || typeof location !== "object") return t("locationNotSet")

    const parts = []
    if (location.tehsil) parts.push(capitalizeFirstLetter(location.tehsil))
    if (location.district) parts.push(capitalizeFirstLetter(location.district))
    if (location.province) parts.push(capitalizeFirstLetter(location.province))

    return parts.length > 0 ? parts.join(", ") : t("locationNotSet")
  }

  // Helper function to capitalize first letter and make rest lowercase
  const capitalizeFirstLetter = (str: string) => {
    if (!str) return str
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
  }

  // Helper function to get farm type display (uses locale spelling, e.g. Urdu script for Urdu)
  const getFarmTypeDisplay = (
    type: $Enums.FarmType,
    subType: string | null
  ) => {
    const baseType = t(`productType.${type}`, {
      defaultValue:
        type === "CHICKEN"
          ? "Chicken"
          : type === "EGG"
            ? "Egg"
            : type === "MILK"
              ? "Milk"
              : type,
    })
    if (!subType) return baseType
    const subtypeKey = String(subType).toUpperCase().replace(/\s+/g, "_")
    const subTypeSpelling = t(`subtypes.${subtypeKey}`, {
      defaultValue: subType,
    })
    return `${baseType} - ${subTypeSpelling}`
  }

  return (
    <Card
      ref={cardRef}
      className="group relative overflow-hidden border-l-4 border-l-primary/20 transition-all duration-200 hover:shadow-lg"
      id={`farm-card-${id}`}
    >
      {/* Telenor-style background wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/60 via-slate-50/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-blue-100/15 to-slate-100/20" />

      {/* Mobile-optimized header */}
      <CardHeader className="relative z-10 pb-2 sm:pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2">
              <CardTitle className="truncate text-base sm:text-lg">
                {name}
              </CardTitle>
            </div>
            <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-4 sm:text-sm">
              <div className="flex items-center gap-1">
                <Package className="size-3 sm:size-4" />
                <span className="truncate">
                  {getFarmTypeDisplay(type, subType)}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="size-3 sm:size-4" />
                <span className="truncate">
                  {getLocationDisplayWithDetails(location)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <Badge
              variant="outline"
              className={`text-xs ${
                status === "ACTIVE"
                  ? "border-green-200 bg-green-100 text-green-800"
                  : "border-gray-200 bg-gray-100 text-gray-800"
              }`}
            >
              {t(`status.${status}`, { defaultValue: status })}
            </Badge>
            <div className="hidden items-center text-xs text-muted-foreground sm:flex">
              <Calendar className="mr-1 size-3" />
              {formatDateConsistent(createdAt)}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pt-0">
        {/* Key metrics - always visible */}
        <div className="mb-3 grid grid-cols-1 gap-3">
          <div className="rounded-lg bg-muted/30 p-2 text-center">
            <div className="text-lg font-bold text-primary sm:text-xl">
              {totalCompletedOrders}
            </div>
            <div className="text-xs text-muted-foreground">
              {t("completedOrders")}
            </div>
          </div>
          {/* Completed Contracts - Commented out for MVP (contracts not included in MVP) */}
          {/* TODO: Uncomment when ready to support contracts */}
          {/* <div className="rounded-lg bg-muted/30 p-2 text-center">
            <div className="text-lg font-bold text-blue-600 sm:text-xl">
              {totalCompletedContracts}
            </div>
            <div className="text-xs text-muted-foreground">
              Completed Contracts
            </div>
          </div> */}
        </div>

        {/* Capacity display - simplified and clear */}
        <div className="mb-3">
          <div className="mb-2 flex items-center justify-between text-xs sm:text-sm">
            <span className="font-medium text-foreground">
              {getCapacityInfo().label}
            </span>
            {getCapacityInfo().remainingLabel != null && (
              <span className="font-medium text-green-600">
                {getCapacityInfo().remainingLabel}
              </span>
            )}
          </div>

          {/* Progress bar showing remaining capacity - only for milk/eggs */}
          {getCapacityInfo().showProgressBar && (
            <div className="mb-2">
              <Progress
                className="h-1 bg-green-100"
                value={getCapacityInfo().remainingPercentage}
              />
            </div>
          )}

          {/* Capacity details */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>
                {t("available")}: {getCapacityInfo().current}
              </span>
              {getCapacityInfo().total != null && (
                <span>
                  {t("total")}: {getCapacityInfo().total}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Last order info - always visible */}
        <div className="mb-2 text-xs text-muted-foreground">
          {lastOrderDate ? (
            <>
              {t("lastOrder")}: {formatDateConsistent(lastOrderDate)}
            </>
          ) : (
            <>{t("noOrdersYet")}</>
          )}
        </div>

        {/* Action Buttons - responsive sizing */}
        <div className="mt-4 flex flex-wrap justify-start gap-2">
          <Button
            className="w-auto bg-gradient-to-r from-green-500 to-green-600 px-3 text-xs text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100 sm:px-4 sm:text-sm"
            size="sm"
            onClick={() => setShowAddCapacityDialog(true)}
          >
            {t("updateCapacity")}
          </Button>
          <Button
            className="w-auto px-3 text-xs sm:px-4 sm:text-sm"
            size="sm"
            variant="outline"
            onClick={() => onViewDetails?.(id)}
          >
            {t("viewDetails")}
          </Button>
        </div>
      </CardContent>

      {/* Edit Capacity Dialog */}
      <SimpleCapacityDialog
        farmId={id}
        open={showAddCapacityDialog}
        onOpenChange={setShowAddCapacityDialog}
      />
    </Card>
  )
}
