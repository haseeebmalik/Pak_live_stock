"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  type ChickenWeightRange,
  type EggCategory,
  type EggSize,
  getSubtypesFor,
} from "@package/utils"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"

import { AddressTransportSection } from "./AddressTransportSection"
import { ContractSummary } from "./ContractSummary"
import { DeliveryScheduleSection } from "./DeliveryScheduleSection"
import { ProductQuantitySection } from "./ProductQuantitySection"

type DeliveryFrequency = $Enums.DeliveryFrequency

function ContractHeader() {
  const router = useRouter()

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-600 via-orange-700 to-red-700 p-4 text-white shadow-2xl sm:p-6 lg:p-8">
      {/* Background Pattern */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      {/* Navigation */}
      <div className="relative mb-4 sm:mb-6">
        <Button
          className="border-white/20 bg-white/10 text-sm text-white backdrop-blur-sm hover:bg-white/20 hover:text-white sm:text-base"
          variant="outline"
          onClick={() => router.back()}
        >
          <ArrowLeft className="mr-2 size-4" />
          <span className="hidden sm:inline">Back</span>
          <span className="sm:hidden">Back</span>
        </Button>
      </div>

      {/* Main Title Section */}
      <div className="relative space-y-3 sm:space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm sm:size-12">
              <svg
                className="size-5 text-white sm:size-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                Create Contract
              </h1>
              <p className="text-lg font-medium text-orange-100 sm:text-xl">
                Set up recurring supply agreements
              </p>
            </div>
          </div>
        </div>

        <p className="max-w-2xl text-base text-orange-100/90 sm:text-lg">
          Define your recurring supply needs and establish long-term
          partnerships with reliable suppliers
        </p>
      </div>
    </div>
  )
}

function ContractFormContent({
  productType,
  setProductType,
  subtype,
  setSubtype,
  eggSize,
  setEggSize,
  eggCategory,
  setEggCategory,
  weightRange,
  setWeightRange,
  quantityValue,
  setQuantityValue,
  frequency,
  setFrequency,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  deliveryAddress,
  setDeliveryAddress,
  hasOwnVehicle,
  setHasOwnVehicle,
  latitude,
  setLatitude,
  longitude,
  setLongitude,
  parseGoogleMapsUrl,
  minQuantity,
}: {
  productType: $Enums.FarmType
  setProductType: (type: $Enums.FarmType) => void
  subtype: string
  setSubtype: (subtype: string) => void
  eggSize: EggSize | undefined
  setEggSize: (size: EggSize | undefined) => void
  eggCategory: EggCategory | undefined
  setEggCategory: (category: EggCategory | undefined) => void
  weightRange: ChickenWeightRange | undefined
  setWeightRange: (range: ChickenWeightRange | undefined) => void
  quantityValue: number
  setQuantityValue: (value: number) => void
  frequency: DeliveryFrequency
  setFrequency: (freq: DeliveryFrequency) => void
  startDate: Date | undefined
  setStartDate: (date: Date | undefined) => void
  endDate: Date | undefined
  setEndDate: (date: Date | undefined) => void
  deliveryAddress: string
  setDeliveryAddress: (address: string) => void
  hasOwnVehicle: string
  setHasOwnVehicle: (vehicle: string) => void
  latitude: number | undefined
  setLatitude: (lat: number | undefined) => void
  longitude: number | undefined
  setLongitude: (lng: number | undefined) => void
  parseGoogleMapsUrl: (url: string) => { lat: number; lng: number } | null
  minQuantity: number
}) {
  return (
    <div className="space-y-6 lg:col-span-2">
      <ProductQuantitySection
        eggCategory={eggCategory}
        eggSize={eggSize}
        minQuantity={minQuantity}
        productType={productType}
        quantityValue={quantityValue}
        setEggCategory={setEggCategory}
        setEggSize={setEggSize}
        setProductType={setProductType}
        setQuantityValue={setQuantityValue}
        setSubtype={setSubtype}
        setWeightRange={setWeightRange}
        subtype={subtype}
        weightRange={weightRange}
      />

      <DeliveryScheduleSection
        endDate={endDate}
        frequency={frequency}
        setEndDate={setEndDate}
        setFrequency={setFrequency}
        setStartDate={setStartDate}
        startDate={startDate}
      />

      <Card>
        <CardHeader>
          <CardTitle>Address & Transport</CardTitle>
        </CardHeader>
        <CardContent>
          <AddressTransportSection
            deliveryAddress={deliveryAddress}
            hasOwnVehicle={hasOwnVehicle}
            latitude={latitude}
            longitude={longitude}
            parseGoogleMapsUrl={parseGoogleMapsUrl}
            setDeliveryAddress={setDeliveryAddress}
            setHasOwnVehicle={setHasOwnVehicle}
            setLatitude={setLatitude}
            setLongitude={setLongitude}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export function ContractCreateForm() {
  const router = useRouter()
  const [productType, setProductType] = useState<$Enums.FarmType>("CHICKEN")
  const [subtype, setSubtype] = useState<string>(
    () => getSubtypesFor("CHICKEN")[0]
  )
  const [eggSize, setEggSize] = useState<EggSize | undefined>(undefined)
  const [eggCategory, setEggCategory] = useState<EggCategory | undefined>(
    undefined
  )
  const [weightRange, setWeightRange] = useState<
    ChickenWeightRange | undefined
  >(undefined)
  const [quantityValue, setQuantityValue] = useState(500)
  const [hasOwnVehicle, setHasOwnVehicle] = useState("no")
  const [frequency, setFrequency] = useState<DeliveryFrequency>("DAILY")
  const [startDate, setStartDate] = useState<Date | undefined>(undefined)
  const [endDate, setEndDate] = useState<Date | undefined>(undefined)
  const [deliveryAddress, setDeliveryAddress] = useState("")
  const [latitude, setLatitude] = useState<number | undefined>(undefined)
  const [longitude, setLongitude] = useState<number | undefined>(undefined)
  // weekend/holiday options removed

  // Parse coordinates from various Google Maps URL formats (same as OrderPlacement)
  function parseGoogleMapsUrl(
    url: string
  ): { lat: number; lng: number } | null {
    if (!url) return null
    const atMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)
    if (atMatch)
      return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) }
    const qMatch = url.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
    if (qMatch)
      return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) }
    const llMatch = url.match(/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
    if (llMatch)
      return { lat: parseFloat(llMatch[1]), lng: parseFloat(llMatch[2]) }
    return null
  }

  // Align min quantity logic with OrderPlacement
  const getMinQuantity = (type: $Enums.FarmType) => {
    switch (type) {
      case "CHICKEN":
        return 100
      case "EGG":
        return 100
      case "MILK":
        return 100
      default:
        return 1
    }
  }
  const minQuantity = getMinQuantity(productType)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      <div className="container mx-auto space-y-8 p-4">
        <ContractHeader />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <ContractFormContent
            deliveryAddress={deliveryAddress}
            eggCategory={eggCategory}
            eggSize={eggSize}
            endDate={endDate}
            frequency={frequency}
            hasOwnVehicle={hasOwnVehicle}
            latitude={latitude}
            longitude={longitude}
            minQuantity={minQuantity}
            parseGoogleMapsUrl={parseGoogleMapsUrl}
            productType={productType}
            quantityValue={quantityValue}
            setDeliveryAddress={setDeliveryAddress}
            setEggCategory={setEggCategory}
            setEggSize={setEggSize}
            setEndDate={setEndDate}
            setFrequency={setFrequency}
            setHasOwnVehicle={setHasOwnVehicle}
            setLatitude={setLatitude}
            setLongitude={setLongitude}
            setProductType={setProductType}
            setQuantityValue={setQuantityValue}
            setStartDate={setStartDate}
            setSubtype={setSubtype}
            setWeightRange={setWeightRange}
            startDate={startDate}
            subtype={subtype}
            weightRange={weightRange}
          />

          <ContractSummary
            eggSize={eggSize}
            endDate={endDate}
            frequency={frequency}
            hasOwnVehicle={hasOwnVehicle}
            latitude={latitude}
            longitude={longitude}
            productType={productType}
            quantityValue={quantityValue}
            startDate={startDate}
            subtype={subtype}
            weightRange={weightRange}
            onCancel={() => router.back()}
            onSave={() => {
              // Dummy save action
            }}
          />
        </div>
      </div>
    </div>
  )
}
