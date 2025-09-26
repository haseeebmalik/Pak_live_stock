"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { type EggSize, getSubtypesFor } from "@package/utils"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"

import { AddressTransportSection } from "./AddressTransportSection"
import { ContractSummary } from "./ContractSummary"
import { DeliveryScheduleSection } from "./DeliveryScheduleSection"
import { ProductQuantitySection } from "./ProductQuantitySection"

type DeliveryFrequency = $Enums.DeliveryFrequency

export function ContractCreateForm() {
  const router = useRouter()
  const [productType, setProductType] = useState<$Enums.FarmType>("CHICKEN")
  const [subtype, setSubtype] = useState<string>(
    () => getSubtypesFor("CHICKEN")[0]
  )
  const [eggSize, setEggSize] = useState<EggSize | undefined>(undefined)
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
        return 500
      case "EGG":
        return 100
      case "MILK":
        return 50
      default:
        return 1
    }
  }
  const minQuantity = getMinQuantity(productType)

  return (
    <div className="container mx-auto space-y-6 p-4">
      <div className="flex items-center gap-4">
        <Button
          className="flex items-center gap-2"
          size="sm"
          variant="outline"
          onClick={() => router.back()}
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Create Contract</h1>
          <p className="text-muted-foreground">
            Define your recurring supply needs. Dummy form, no API calls.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <ProductQuantitySection
            eggSize={eggSize}
            minQuantity={minQuantity}
            productType={productType}
            quantityValue={quantityValue}
            setEggSize={setEggSize}
            setProductType={setProductType}
            setQuantityValue={setQuantityValue}
            setSubtype={setSubtype}
            subtype={subtype}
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
          onCancel={() => router.back()}
          onSave={() => {
            // Dummy save action
          }}
        />
      </div>
    </div>
  )
}
