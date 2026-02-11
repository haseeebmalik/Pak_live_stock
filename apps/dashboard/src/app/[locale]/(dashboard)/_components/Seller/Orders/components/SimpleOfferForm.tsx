/* eslint-disable  import/order, sort-imports, @typescript-eslint/no-unnecessary-condition, max-lines*/
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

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

import { OrderDetailsCard } from "./OrderDetailsCard"

type SimpleOfferFormProps = {
  order: SellerNegotiationContext
  isSubmitting: boolean
  onSubmit: (offerData: {
    farmId: string
    flockId?: string
    weightPerBirdKg?: number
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
  const { t } = useTranslation("negotiation")
  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold" htmlFor="price">
        {t("seller.offerForm.pricePerUnit", { unit })}
      </Label>

      <Input
        required
        className="pl-12 text-lg font-medium"
        id="price"
        min="0"
        placeholder={t("seller.offerForm.placeholderPkr")}
        step="0.01"
        type="number"
        value={pricePerUnit}
        onChange={(e) => setPricePerUnit(e.target.value)}
      />

      {pricePerUnit && !isNaN(parseFloat(pricePerUnit)) && (
        <div className="space-y-3">
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-green-700">
                  {t("seller.offerForm.orderAmount")}
                </span>
                <span className="text-base font-semibold text-green-800">
                  PKR {calculateTotal().toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-green-700">
                  {t("seller.offerForm.serviceFee")}
                </span>
                <span className="text-base font-semibold text-green-800">
                  PKR {BUYER_SERVICE_FEE}
                </span>
              </div>
              <p className="text-xs text-green-600">
                {t("seller.offerForm.serviceFeeHint")}
              </p>
              <div className="flex items-center justify-between border-t border-green-300 pt-3">
                <span className="text-base font-semibold text-green-900">
                  {t("seller.offerForm.subtotal")}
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
                return t("seller.offerForm.calculationLine", {
                  quantity: `${normalizedQuantity.value} ${normalizedQuantity.unit}`,
                  price: parseFloat(pricePerUnit).toLocaleString(),
                })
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
  const { t } = useTranslation("negotiation")
  // If buyer provides transport, seller cannot offer transport
  const isDisabled = hasOwnVehicle

  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold">
        {t("seller.offerForm.transportService")}
      </Label>
      <div
        className={`flex items-center justify-between rounded-lg border p-4 ${
          isDisabled ? "opacity-60" : ""
        }`}
      >
        <div className="flex items-center gap-3">
          <Truck className="size-5 text-muted-foreground" />
          <div>
            <p className="font-medium">
              {t("seller.offerForm.offerTransport")}
            </p>
            <p className="text-sm text-muted-foreground">
              {isDisabled
                ? t("seller.offerForm.buyerOwnVehicle")
                : t("seller.offerForm.includeDelivery")}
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
            {t("seller.offerForm.transportAttractive")}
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
  /** For CHICKEN: only show capacity warning when there is at least one flock ready for sale */
  selectedFarmReadyFlocksCount: number
}

function FarmSelectionSection({
  farms,
  selectedFarmId,
  onSelectFarm,
  orderQuantity,
  productType,
  orderId,
  selectedFarmReadyFlocksCount,
}: FarmSelectionSectionProps) {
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

  const { t } = useTranslation("negotiation")

  if (farms.length === 0) {
    return (
      <div className="space-y-3">
        <Label className="text-base font-semibold">
          {t("seller.offerForm.selectFarm")}
        </Label>
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <p className="mb-3 text-sm text-yellow-800">
            {t("seller.offerForm.noFarmsMessage", {
              productType: t(
                `seller.offerForm.productTypeSpelled.${productType}` as const
              ),
            })}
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
            {t("seller.offerForm.createFarm")}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold">
        {t("seller.offerForm.selectFarm")}
      </Label>
      <Select value={selectedFarmId} onValueChange={onSelectFarm}>
        <SelectTrigger>
          <SelectValue
            placeholder={t("seller.offerForm.chooseFarmPlaceholder")}
          />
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
              {t("seller.offerForm.availableCapacity")}
            </p>
            <p className="text-sm font-semibold text-gray-900">
              {getCapacityDisplay(selectedFarm)}
            </p>
            {selectedFarm.capacityMode === "PER_DAY" &&
              selectedFarm.totalDailyCapacity && (
                <p className="text-xs text-gray-500">
                  {t("seller.offerForm.totalDaily")}{" "}
                  {selectedFarm.totalDailyCapacity.toLocaleString()}{" "}
                  {selectedFarm.capacityUnit}
                </p>
              )}
          </div>
        </div>
      )}

      {selectedFarm &&
        !hasEnoughCapacity &&
        (productType !== "CHICKEN" || selectedFarmReadyFlocksCount > 0) && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-600" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-800">
                {t("seller.offerForm.insufficientCapacity")}
              </p>
              <p className="mt-1 text-xs text-red-700">
                {t("seller.offerForm.insufficientCapacityMessage", {
                  required: orderQuantity.toLocaleString(),
                  unit: selectedFarm.capacityUnit,
                  available:
                    selectedFarm.capacityMode === "ONE_TIME"
                      ? selectedFarm.availableSellingCapacity.toLocaleString()
                      : selectedFarm.availableDailyCapacity.toLocaleString(),
                })}
              </p>
              <div className="mt-3">
                <Button
                  className="h-8 bg-gradient-to-r from-green-500 to-green-600 px-3 py-1 text-xs text-white shadow-lg transition-all duration-300 hover:from-green-600 hover:to-green-700 hover:shadow-xl"
                  type="button"
                  onClick={() => {
                    if (!selectedFarmId) return
                    router.push(
                      `/${locale}/seller/farms/${selectedFarmId}/management`
                    )
                  }}
                >
                  {t("seller.offerForm.openFarmManagement")}
                </Button>
              </div>
            </div>
          </div>
        )}
    </div>
  )
}

type ReadyFlock = NonNullable<
  SellerNegotiationContext["sellerFarms"][number]["readyFlocks"]
>[number]

type FlockSelectionSectionProps = {
  farmId: string
  readyFlocks: ReadyFlock[]
  selectedFlockId: string
  onSelectFlock: (flockId: string) => void
  weightPerBirdKg: string
  onChangeWeightPerBirdKg: (value: string) => void
}

function FlockSelectionSection({
  farmId,
  readyFlocks,
  selectedFlockId,
  onSelectFlock,
  weightPerBirdKg,
  onChangeWeightPerBirdKg,
}: FlockSelectionSectionProps) {
  const { t } = useTranslation("negotiation")
  const router = useRouter()
  const { locale } = useLocale()

  if (readyFlocks.length === 0) {
    return (
      <div className="space-y-3">
        <Label className="text-base font-semibold">
          {t("seller.offerForm.selectFlock")}
        </Label>
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <p className="text-sm text-yellow-800">
            {t("seller.offerForm.noReadyFlocksMessage")}
          </p>
          <Button
            className="mt-3 w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:from-green-600 hover:to-green-700 hover:shadow-xl"
            type="button"
            onClick={() => {
              router.push(`/${locale}/seller/farms/${farmId}/management`)
            }}
          >
            {t("seller.offerForm.openFarmManagement")}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold">
        {t("seller.offerForm.selectFlock")}
      </Label>
      <Select value={selectedFlockId} onValueChange={onSelectFlock}>
        <SelectTrigger>
          <SelectValue
            placeholder={t("seller.offerForm.chooseFlockPlaceholder")}
          />
        </SelectTrigger>
        <SelectContent>
          {readyFlocks.map((flock) => (
            <SelectItem key={flock.id} value={flock.id}>
              {flock.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="space-y-2">
        <Label className="text-sm font-medium" htmlFor="weightPerBirdKg">
          {t("seller.offerForm.weightPerBirdKg")}
        </Label>
        <Input
          required
          id="weightPerBirdKg"
          min="0"
          placeholder={t("seller.offerForm.weightPerBirdKgPlaceholder")}
          step="0.001"
          type="number"
          value={weightPerBirdKg}
          onChange={(e) => onChangeWeightPerBirdKg(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          {t("seller.offerForm.weightPerBirdKgHint")}
        </p>
      </div>
    </div>
  )
}

export function SimpleOfferForm({
  order,
  isSubmitting,
  onSubmit,
  orderId,
}: SimpleOfferFormProps) {
  const { t } = useTranslation("negotiation")
  const { toast } = useToast()
  const [pricePerUnit, setPricePerUnit] = useState<string>("")
  const [offersTransport, setOffersTransport] = useState<boolean>(false)
  const [selectedFarmId, setSelectedFarmId] = useState<string>(
    order.sellerFarms[0]?.id || ""
  )
  const [selectedFlockId, setSelectedFlockId] = useState<string>("")
  const [weightPerBirdKg, setWeightPerBirdKg] = useState<string>("")

  // Auto-select farm if there's only one farm available
  useEffect(() => {
    if (order.sellerFarms.length === 1) {
      const singleFarmId = order.sellerFarms[0]?.id
      if (singleFarmId && selectedFarmId !== singleFarmId) {
        setSelectedFarmId(singleFarmId)
      }
    }
  }, [order.sellerFarms, selectedFarmId])

  const selectedFarm = order.sellerFarms.find((f) => f.id === selectedFarmId)
  const readyFlocks = selectedFarm?.readyFlocks ?? []

  // Auto-select flock when there is exactly one ready flock (CHICKEN only)
  useEffect(() => {
    if (order.productType !== "CHICKEN") return

    if (!selectedFarmId) {
      setSelectedFlockId("")
      setWeightPerBirdKg("")
      return
    }

    if (readyFlocks.length === 1) {
      const only = readyFlocks[0]
      if (only?.id) setSelectedFlockId(only.id)
      if (only?.latestAvgWeightKg != null && only.latestAvgWeightKg > 0) {
        setWeightPerBirdKg(String(only.latestAvgWeightKg))
      } else {
        setWeightPerBirdKg("")
      }
      return
    }

    // Multiple (or zero) ready flocks → require explicit selection
    setSelectedFlockId("")
    setWeightPerBirdKg("")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFarmId])

  // If user selects a flock and weight is empty, prefill from latest weight entry
  useEffect(() => {
    if (order.productType !== "CHICKEN") return
    if (!selectedFlockId) return
    if (weightPerBirdKg) return

    const flock = readyFlocks.find((f) => f.id === selectedFlockId)
    if (flock?.latestAvgWeightKg != null && flock.latestAvgWeightKg > 0) {
      setWeightPerBirdKg(String(flock.latestAvgWeightKg))
    }
  }, [order.productType, readyFlocks, selectedFlockId, weightPerBirdKg])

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
        title: t("seller.offerForm.invalidPrice"),
        description: t("seller.offerForm.invalidPriceMessage"),
      })
      return
    }

    if (!selectedFarmId) {
      toast({
        variant: "destructive",
        title: t("seller.offerForm.farmRequired"),
        description: t("seller.offerForm.farmRequiredMessage"),
      })
      return
    }

    // For CHICKEN: validate ready flocks first so we show one clear message
    if (order.productType === "CHICKEN") {
      if (readyFlocks.length === 0) {
        toast({
          variant: "destructive",
          title: t("seller.offerForm.noReadyFlocksTitle"),
          description: t("seller.offerForm.noReadyFlocksMessage"),
        })
        return
      }
    }

    // Validate capacity when farm has ready flocks (or non-CHICKEN): show capacity error only then
    if (
      !hasEnoughCapacity &&
      selectedFarm &&
      (order.productType !== "CHICKEN" || readyFlocks.length > 0)
    ) {
      const capacityField =
        selectedFarm.capacityMode === "ONE_TIME"
          ? t("seller.offerForm.sellingCapacity")
          : t("seller.offerForm.dailyAvailableCapacity")
      const availableCapacity =
        selectedFarm.capacityMode === "ONE_TIME"
          ? selectedFarm.availableSellingCapacity
          : selectedFarm.availableDailyCapacity

      toast({
        variant: "destructive",
        title: t("seller.offerForm.insufficientCapacity"),
        description: t("seller.offerForm.insufficientCapacityDescription", {
          quantity: order.quantity.toLocaleString(),
          unit: selectedFarm.capacityUnit,
          available: availableCapacity.toLocaleString(),
          capacityField,
        }),
      })
      return
    }

    if (order.productType === "CHICKEN") {
      if (!selectedFlockId) {
        toast({
          variant: "destructive",
          title: t("seller.offerForm.flockRequired"),
          description: t("seller.offerForm.flockRequiredMessage"),
        })
        return
      }
      const weight = parseFloat(weightPerBirdKg)
      if (isNaN(weight) || weight <= 0) {
        toast({
          variant: "destructive",
          title: t("seller.offerForm.weightPerBirdInvalid"),
          description: t("seller.offerForm.weightPerBirdInvalidMessage"),
        })
        return
      }
    }

    onSubmit({
      farmId: selectedFarmId,
      ...(order.productType === "CHICKEN"
        ? {
            flockId: selectedFlockId,
            weightPerBirdKg: parseFloat(weightPerBirdKg),
          }
        : {}),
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

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <OrderDetailsCard showTransportHint order={order} />

      {/* Offer Form */}
      <Card className="h-fit self-start border-l-4 border-l-blue-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="size-5" />
            {t("seller.offerForm.placeYourOffer")}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {t("seller.offerForm.subtitle")}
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
              selectedFarmReadyFlocksCount={readyFlocks.length}
              onSelectFarm={setSelectedFarmId}
            />

            {order.productType === "CHICKEN" && selectedFarmId && (
              <FlockSelectionSection
                farmId={selectedFarmId}
                readyFlocks={readyFlocks}
                selectedFlockId={selectedFlockId}
                weightPerBirdKg={weightPerBirdKg}
                onChangeWeightPerBirdKg={setWeightPerBirdKg}
                onSelectFlock={setSelectedFlockId}
              />
            )}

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
                !hasEnoughCapacity ||
                (order.productType === "CHICKEN" &&
                  (readyFlocks.length === 0 ||
                    !selectedFlockId ||
                    !weightPerBirdKg ||
                    isNaN(parseFloat(weightPerBirdKg)) ||
                    parseFloat(weightPerBirdKg) <= 0))
              }
            >
              {isSubmitting
                ? t("seller.offerForm.submittingOffer")
                : t("seller.offerForm.submitOffer")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
