/* eslint-disable  @typescript-eslint/no-unnecessary-condition, max-lines*/
"use client"

import { useEffect, useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Switch } from "@package/ui/switch"
import { useToast } from "@package/ui/toast"
import {
  BUYER_SERVICE_FEE,
  normalizeQuantityToProperUnits,
} from "@package/utils"
import { AlertTriangle, DollarSign, Plus, Truck } from "lucide-react"
import { useRouter } from "next/navigation"

import type { SellerNegotiationContext } from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import { useLocale } from "@/hooks/useLocale"
import { formatLocationName } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import { api } from "@/lib/trpc/react"

import { OrderDetailsCard } from "./OrderDetailsCard"
import { SimpleCapacityDialog } from "../../Farms/components/SimpleCapacityDialog"

type SimpleOfferFormProps = {
  order: SellerNegotiationContext
  isSubmitting: boolean
  onSubmit: (offerData: {
    farmId: string
    pricePerUnit: number
    offersTransport: boolean
  }) => void
  orderId: string
}

type PriceInputSectionProps = {
  pricePerUnit: string
  setPricePerUnit: (value: string) => void
  unit: string
  quantity: number
  calculateTotal: () => number
  productType: "EGG" | "CHICKEN" | "MILK"
}

type TransportSectionProps = {
  offersTransport: boolean
  setOffersTransport: (value: boolean) => void
  hasOwnVehicle: boolean
}

function PriceInputSection({
  pricePerUnit,
  setPricePerUnit,
  unit,
  quantity,
  calculateTotal,
  productType,
}: PriceInputSectionProps) {
  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold" htmlFor="price">
        Price per {unit}
      </Label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          PKR
        </span>
        <Input
          required
          className="pl-12 text-lg font-medium"
          id="price"
          min="0"
          placeholder="0"
          step="0.01"
          type="number"
          value={pricePerUnit}
          onChange={(e) => setPricePerUnit(e.target.value)}
        />
      </div>

      {pricePerUnit && !isNaN(parseFloat(pricePerUnit)) && (
        <div className="space-y-3">
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-green-700">
                  Order Amount:
                </span>
                <span className="text-base font-semibold text-green-800">
                  PKR {calculateTotal().toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-green-700">
                  Service Fee:
                </span>
                <span className="text-base font-semibold text-green-800">
                  PKR {BUYER_SERVICE_FEE}
                </span>
              </div>
              <p className="text-xs text-green-600">
                Take this service fee from the buyer
              </p>
              <div className="flex items-center justify-between border-t border-green-300 pt-3">
                <span className="text-base font-semibold text-green-900">
                  Subtotal:
                </span>
                <span className="text-xl font-bold text-green-900">
                  PKR {(calculateTotal() + BUYER_SERVICE_FEE).toLocaleString()}
                </span>
              </div>
            </div>
            <p className="mt-3 text-xs text-green-600">
              {(() => {
                const normalizedQuantity = normalizeQuantityToProperUnits(
                  productType,
                  { value: quantity, unit }
                )
                return `${normalizedQuantity.value} ${normalizedQuantity.unit} × PKR ${parseFloat(pricePerUnit).toLocaleString()}`
              })()}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function TransportSection({
  offersTransport,
  setOffersTransport,
  hasOwnVehicle,
}: TransportSectionProps) {
  // If buyer provides transport, seller cannot offer transport
  const isDisabled = hasOwnVehicle

  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold">Transport Service</Label>
      <div
        className={`flex items-center justify-between rounded-lg border p-4 ${
          isDisabled ? "opacity-60" : ""
        }`}
      >
        <div className="flex items-center gap-3">
          <Truck className="size-5 text-muted-foreground" />
          <div>
            <p className="font-medium">Offer Transport Service</p>
            <p className="text-sm text-muted-foreground">
              {isDisabled
                ? "Buyer will provide their own vehicle"
                : "Include delivery in your offer"}
            </p>
          </div>
        </div>
        <Switch
          checked={offersTransport}
          disabled={isDisabled}
          onCheckedChange={setOffersTransport}
        />
      </div>

      {offersTransport && !isDisabled && (
        <div className="rounded border border-blue-200 bg-blue-50 p-3">
          <p className="text-xs text-blue-700">
            ✅ Great! Offering transport makes your offer more attractive
          </p>
        </div>
      )}
    </div>
  )
}

type FarmSelectionSectionProps = {
  farms: SellerNegotiationContext["sellerFarms"]
  selectedFarmId: string
  onSelectFarm: (farmId: string) => void
  orderQuantity: number
  productType: "EGG" | "CHICKEN" | "MILK"
  orderId: string
}

function FarmSelectionSection({
  farms,
  selectedFarmId,
  onSelectFarm,
  orderQuantity,
  productType,
  orderId,
  onOpenCapacityDialog,
}: FarmSelectionSectionProps & {
  onOpenCapacityDialog: (farmId: string) => void
}) {
  const router = useRouter()
  const { locale } = useLocale()
  const selectedFarm = farms.find((f) => f.id === selectedFarmId)

  // Calculate if selected farm has enough capacity
  const hasEnoughCapacity = selectedFarm
    ? (() => {
        if (selectedFarm.capacityMode === "ONE_TIME") {
          // For chicken farms
          return selectedFarm.availableSellingCapacity >= orderQuantity
        } else {
          // For milk/egg farms
          return selectedFarm.availableDailyCapacity >= orderQuantity
        }
      })()
    : false // Changed from true to false - if no farm selected, can't proceed

  const getCapacityDisplay = (farm: (typeof farms)[0]) => {
    if (farm.capacityMode === "ONE_TIME") {
      return `${farm.availableSellingCapacity.toLocaleString()} ${farm.capacityUnit}`
    } else {
      return `${farm.availableDailyCapacity.toLocaleString()} / ${farm.totalDailyCapacity?.toLocaleString() || "N/A"} ${farm.capacityUnit}`
    }
  }

  if (farms.length === 0) {
    return (
      <div className="space-y-3">
        <Label className="text-base font-semibold">Select Farm</Label>
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <p className="mb-3 text-sm text-yellow-800">
            ⚠️ No active farms found for {productType} products. Please create a
            farm first.
          </p>
          <Button
            className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100"
            type="button"
            onClick={() => {
              // Store orderId in localStorage before navigating to create farm page
              localStorage.setItem(
                "pak-livestock-create-farm-return-order-id",
                orderId
              )
              router.push(`/${locale}/seller/farms/new`)
            }}
          >
            <Plus className="mr-2 size-4" />
            Create Farm
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold">Select Farm</Label>
      <Select value={selectedFarmId} onValueChange={onSelectFarm}>
        <SelectTrigger>
          <SelectValue placeholder="Choose a farm to offer from" />
        </SelectTrigger>
        <SelectContent>
          {farms.map((farm) => (
            <SelectItem key={farm.id} value={farm.id}>
              {farm.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {selectedFarm && (
        <div className="space-y-2 rounded-lg border bg-gray-50 p-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-gray-900">
              {selectedFarm.name}
            </p>
            <p className="text-xs text-gray-600">
              📍 {formatLocationName(selectedFarm.tehsil)},{" "}
              {formatLocationName(selectedFarm.district)},{" "}
              {formatLocationName(selectedFarm.province)}
            </p>
          </div>
          <div className="border-t pt-2">
            <p className="text-xs font-medium text-gray-700">
              Available Capacity:
            </p>
            <p className="text-sm font-semibold text-gray-900">
              {getCapacityDisplay(selectedFarm)}
            </p>
            {selectedFarm.capacityMode === "PER_DAY" &&
              selectedFarm.totalDailyCapacity && (
                <p className="text-xs text-gray-500">
                  Total Daily:{" "}
                  {selectedFarm.totalDailyCapacity.toLocaleString()}{" "}
                  {selectedFarm.capacityUnit}
                </p>
              )}
          </div>
        </div>
      )}

      {selectedFarm && !hasEnoughCapacity && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-600" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-800">
              Insufficient Capacity
            </p>
            <p className="mt-1 text-xs text-red-700">
              Order requires {orderQuantity.toLocaleString()}{" "}
              {selectedFarm.capacityUnit}, but farm has{" "}
              {selectedFarm.capacityMode === "ONE_TIME"
                ? selectedFarm.availableSellingCapacity.toLocaleString()
                : selectedFarm.availableDailyCapacity.toLocaleString()}{" "}
              {selectedFarm.capacityUnit}. Please increase your farm capacity.
            </p>
            <div className="mt-3">
              <Button
                className="h-8 bg-gradient-to-r from-green-500 to-green-600 px-3 py-1 text-xs text-white shadow-lg transition-all duration-300 hover:from-green-600 hover:to-green-700 hover:shadow-xl"
                type="button"
                onClick={() => {
                  if (selectedFarmId) {
                    onOpenCapacityDialog(selectedFarmId)
                  }
                }}
              >
                Add Capacity
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function SimpleOfferForm({
  order,
  isSubmitting,
  onSubmit,
  orderId,
}: SimpleOfferFormProps) {
  const { toast } = useToast()
  const utils = api.useUtils()
  const [pricePerUnit, setPricePerUnit] = useState<string>("")
  const [offersTransport, setOffersTransport] = useState<boolean>(false)
  const [selectedFarmId, setSelectedFarmId] = useState<string>(
    order.sellerFarms[0]?.id || ""
  )
  const [capacityDialogOpen, setCapacityDialogOpen] = useState<boolean>(false)
  const [capacityDialogFarmId, setCapacityDialogFarmId] = useState<string>("")

  // Auto-select farm if there's only one farm available
  useEffect(() => {
    if (order.sellerFarms.length === 1) {
      const singleFarmId = order.sellerFarms[0]?.id
      if (singleFarmId && selectedFarmId !== singleFarmId) {
        setSelectedFarmId(singleFarmId)
      }
    }
  }, [order.sellerFarms, selectedFarmId])

  // Close capacity dialog if selected farm changes while dialog is open
  // This ensures the dialog always works with the currently selected farm
  useEffect(() => {
    if (
      capacityDialogOpen &&
      capacityDialogFarmId &&
      capacityDialogFarmId !== selectedFarmId
    ) {
      setCapacityDialogOpen(false)
      setCapacityDialogFarmId("")
    }
  }, [selectedFarmId, capacityDialogOpen, capacityDialogFarmId])

  const selectedFarm = order.sellerFarms.find((f) => f.id === selectedFarmId)

  // Calculate if selected farm has enough capacity
  const hasEnoughCapacity = selectedFarm
    ? (() => {
        if (selectedFarm.capacityMode === "ONE_TIME") {
          // For chicken farms
          return selectedFarm.availableSellingCapacity >= order.quantity
        } else {
          // For milk/egg farms
          return selectedFarm.availableDailyCapacity >= order.quantity
        }
      })()
    : false

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const price = parseFloat(pricePerUnit)

    if (isNaN(price) || price <= 0) {
      toast({
        variant: "destructive",
        title: "Invalid Price",
        description: "Please enter a valid price greater than zero.",
      })
      return
    }

    if (!selectedFarmId) {
      toast({
        variant: "destructive",
        title: "Farm Selection Required",
        description: "Please select a farm to place your offer.",
      })
      return
    }

    // Validate capacity before submitting
    if (!hasEnoughCapacity && selectedFarm) {
      const capacityField =
        selectedFarm.capacityMode === "ONE_TIME"
          ? "selling capacity"
          : "daily available capacity"
      const availableCapacity =
        selectedFarm.capacityMode === "ONE_TIME"
          ? selectedFarm.availableSellingCapacity
          : selectedFarm.availableDailyCapacity

      toast({
        variant: "destructive",
        title: "Insufficient Capacity",
        description: `Order requires ${order.quantity.toLocaleString()} ${selectedFarm.capacityUnit}, but farm has ${availableCapacity.toLocaleString()} ${selectedFarm.capacityUnit}. Please increase your farm's ${capacityField}.`,
      })
      return
    }

    onSubmit({
      farmId: selectedFarmId,
      pricePerUnit: price,
      // If buyer provides transport, seller cannot offer transport
      offersTransport: order.hasOwnVehicle ? false : offersTransport,
    })
  }

  const calculateTotal = () => {
    const price = parseFloat(pricePerUnit)
    if (isNaN(price)) return 0
    return price * order.quantity
  }

  const handleOpenCapacityDialog = (farmId: string) => {
    // Ensure we're using the currently selected farm
    const farmToUse = farmId || selectedFarmId
    if (!farmToUse) {
      toast({
        variant: "destructive",
        title: "No Farm Selected",
        description: "Please select a farm first before updating capacity.",
      })
      return
    }

    setCapacityDialogFarmId(farmToUse)
    setCapacityDialogOpen(true)
  }

  const handleCapacityDialogClose = async (open: boolean) => {
    setCapacityDialogOpen(open)
    if (!open) {
      // Invalidate order query to refresh capacity data
      await utils.seller.getOrderDetailForNegotiation.invalidate({ orderId })
    }
  }

  const handleCapacityDialogSuccess = async () => {
    // Invalidate order query to refresh capacity data after successful update
    await utils.seller.getOrderDetailForNegotiation.invalidate({ orderId })
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <OrderDetailsCard showTransportHint order={order} />

      {/* Offer Form */}
      <Card className="h-fit self-start border-l-4 border-l-blue-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="size-5" />
            Place Your Offer
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Enter your competitive price and transport options
          </p>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <FarmSelectionSection
              farms={order.sellerFarms}
              orderId={orderId}
              orderQuantity={order.quantity}
              productType={order.productType as "EGG" | "CHICKEN" | "MILK"}
              selectedFarmId={selectedFarmId}
              onOpenCapacityDialog={handleOpenCapacityDialog}
              onSelectFarm={setSelectedFarmId}
            />

            <PriceInputSection
              calculateTotal={calculateTotal}
              pricePerUnit={pricePerUnit}
              productType={order.productType as "EGG" | "CHICKEN" | "MILK"}
              quantity={order.quantity}
              setPricePerUnit={setPricePerUnit}
              unit={order.unit}
            />

            <TransportSection
              hasOwnVehicle={order.hasOwnVehicle ?? false}
              offersTransport={offersTransport}
              setOffersTransport={setOffersTransport}
            />

            <Button
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100"
              size="lg"
              type="submit"
              disabled={
                isSubmitting ||
                !pricePerUnit ||
                isNaN(parseFloat(pricePerUnit)) ||
                !selectedFarmId ||
                order.sellerFarms.length === 0 ||
                !hasEnoughCapacity
              }
            >
              {isSubmitting ? "Submitting Offer..." : "Submit Offer"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Capacity Update Dialog - Only show for currently selected farm */}
      {capacityDialogFarmId && capacityDialogFarmId === selectedFarmId && (
        <SimpleCapacityDialog
          farmId={capacityDialogFarmId}
          open={capacityDialogOpen}
          onOpenChange={handleCapacityDialogClose}
          onSuccess={handleCapacityDialogSuccess}
        />
      )}
    </div>
  )
}
