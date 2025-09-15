/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Calendar } from "@package/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { BaseLineChart } from "@package/ui/charts"
import { Popover, PopoverContent, PopoverTrigger } from "@package/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { cn } from "@package/utils"
import {
  EGG_SIZE_WEIGHTS,
  EGG_SIZES,
  type EggSize,
  FARM_PRODUCT_TYPES,
  formatProductDisplay,
  getSubtypesFor,
  getUnitFor,
} from "@package/utils"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"

import type { $Enums } from "@package/db"

// Define DateRange type to match react-day-picker's expected format
interface DateRange {
  from: Date | undefined
  to?: Date | undefined
}

type PriceData = {
  name: string
  price: number
}

// Static mock data for demonstration - TODO: Move to separate data file
const mockPriceData: Record<string, PriceData[]> = {
  "CHICKEN-BROILER": [
    { name: "2025-08-10", price: 520 },
    { name: "2025-08-17", price: 535 },
    { name: "2025-08-24", price: 540 },
    { name: "2025-08-31", price: 545 },
    { name: "2025-09-07", price: 550 },
  ],
  "CHICKEN-DESI": [
    { name: "2025-08-10", price: 680 },
    { name: "2025-08-17", price: 690 },
    { name: "2025-08-24", price: 700 },
    { name: "2025-08-31", price: 710 },
    { name: "2025-09-07", price: 720 },
  ],
  "EGG-DESI-MEDIUM": [
    { name: "2025-08-10", price: 18 },
    { name: "2025-08-17", price: 19 },
    { name: "2025-08-24", price: 20 },
    { name: "2025-08-31", price: 21 },
    { name: "2025-09-07", price: 22 },
  ],
  "EGG-POULTRY-LARGE": [
    { name: "2025-08-10", price: 16 },
    { name: "2025-08-17", price: 17 },
    { name: "2025-08-24", price: 18 },
    { name: "2025-08-31", price: 19 },
    { name: "2025-09-07", price: 20 },
  ],
  "MILK-COW": [
    { name: "2025-08-10", price: 140 },
    { name: "2025-08-17", price: 145 },
    { name: "2025-08-24", price: 150 },
    { name: "2025-08-31", price: 155 },
    { name: "2025-09-07", price: 160 },
  ],
  "MILK-BUFFALO": [
    { name: "2025-08-10", price: 160 },
    { name: "2025-08-17", price: 165 },
    { name: "2025-08-24", price: 170 },
    { name: "2025-08-31", price: 175 },
    { name: "2025-09-07", price: 180 },
  ],
}

export function PriceAnalytics() {
  const [selectedProduct, setSelectedProduct] =
    useState<$Enums.FarmType>("CHICKEN")
  const [selectedSubtype, setSelectedSubtype] = useState<string>("BROILER")
  const [selectedSize, setSelectedSize] = useState<EggSize | undefined>(
    undefined
  )
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(2025, 7, 10), // Aug 10, 2025
    to: new Date(2025, 8, 7), // Sep 7, 2025
  })

  const availableSubtypes = getSubtypesFor(selectedProduct)
  const unit = getUnitFor(selectedProduct)

  // Generate data key for mock data lookup
  const generateDataKey = (): string => {
    let key = `${selectedProduct}-${selectedSubtype}`
    if (selectedProduct === "EGG" && selectedSize) {
      key += `-${selectedSize}`
    }
    return key
  }

  const chartData = mockPriceData[generateDataKey()] || []
  const currentPrice = chartData[chartData.length - 1]?.price || 0

  // Handle product type change
  const handleProductChange = (value: $Enums.FarmType) => {
    setSelectedProduct(value)
    const subtypes = getSubtypesFor(value)
    setSelectedSubtype(subtypes[0])
    setSelectedSize(value === "EGG" ? "MEDIUM" : undefined)
  }

  // Handle subtype change
  const handleSubtypeChange = (value: string) => {
    setSelectedSubtype(value)
    if (selectedProduct === "EGG" && !selectedSize) {
      setSelectedSize("MEDIUM")
    }
  }

  // Handle date range change with proper typing
  const handleDateRangeChange = (range: DateRange | undefined) => {
    setDateRange(range || { from: undefined, to: undefined })
  }

  return (
    <Card className="w-full">
      <CardHeader className="space-y-4">
        <CardTitle>Price Analytics</CardTitle>

        <ControlsGrid
          availableSubtypes={availableSubtypes}
          dateRange={dateRange}
          selectedProduct={selectedProduct}
          selectedSize={selectedSize}
          selectedSubtype={selectedSubtype}
          onDateRangeChange={handleDateRangeChange}
          onProductChange={handleProductChange}
          onSizeChange={setSelectedSize}
          onSubtypeChange={handleSubtypeChange}
        />

        <CurrentPriceSummary
          currentPrice={currentPrice}
          unit={unit}
          label={formatProductDisplay(
            selectedProduct,
            selectedSubtype,
            selectedSize
          )}
        />
      </CardHeader>

      <CardContent>
        <BaseLineChart
          data={chartData}
          lineColors={{ price: "#16a34a" }}
          title=""
          tooltipInfo={`Historical price trends for ${formatProductDisplay(selectedProduct, selectedSubtype, selectedSize)}`}
        />
      </CardContent>
    </Card>
  )
}

type ControlsGridProps = {
  selectedProduct: $Enums.FarmType
  selectedSubtype: string
  selectedSize: EggSize | undefined
  dateRange: DateRange
  availableSubtypes: readonly string[]
  onProductChange: (value: $Enums.FarmType) => void
  onSubtypeChange: (value: string) => void
  onSizeChange: (value: EggSize) => void
  onDateRangeChange: (range: DateRange | undefined) => void
}

function ControlsGrid({
  selectedProduct,
  selectedSubtype,
  selectedSize,
  dateRange,
  availableSubtypes,
  onProductChange,
  onSubtypeChange,
  onSizeChange,
  onDateRangeChange,
}: ControlsGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="product-type">
          Product Type
        </label>
        <Select value={selectedProduct} onValueChange={onProductChange}>
          <SelectTrigger id="product-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FARM_PRODUCT_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="product-subtype">
          Subtype
        </label>
        <Select value={selectedSubtype} onValueChange={onSubtypeChange}>
          <SelectTrigger id="product-subtype">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableSubtypes.map((subtype: string) => (
              <SelectItem key={subtype} value={subtype}>
                {subtype}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedProduct === "EGG" && (
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="egg-size">
            Size
          </label>
          <Select
            value={selectedSize}
            onValueChange={(value) => onSizeChange(value as EggSize)}
          >
            <SelectTrigger id="egg-size">
              <SelectValue placeholder="Select size" />
            </SelectTrigger>
            <SelectContent>
              {EGG_SIZES.map((size) => (
                <SelectItem key={size} value={size}>
                  {size} ({EGG_SIZE_WEIGHTS[size]})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="date-range">
          Date Range
        </label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              id="date-range"
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !dateRange.from && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 size-4" />
              {(() => {
                if (!dateRange?.from) return <span>Pick a date range</span>
                if (!dateRange.to) return format(dateRange.from, "LLL dd, y")
                return (
                  <>
                    {format(dateRange.from, "LLL dd, y")} -{" "}
                    {format(dateRange.to, "LLL dd, y")}
                  </>
                )
              })()}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              initialFocus
              defaultMonth={dateRange?.from}
              mode="range"
              numberOfMonths={2}
              selected={dateRange}
              onSelect={onDateRangeChange}
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
type CurrentPriceSummaryProps = {
  label: string
  currentPrice: number
  unit: string
}

function CurrentPriceSummary({
  label,
  currentPrice,
  unit,
}: CurrentPriceSummaryProps) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-muted/50 p-4">
      <div>
        <p className="text-sm text-muted-foreground">Current Price - {label}</p>
        <p className="text-2xl font-bold">
          PKR {currentPrice.toLocaleString()} / {unit}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm text-muted-foreground">Last Updated</p>
        <p className="text-sm font-medium">Today</p>
      </div>
    </div>
  )
}
