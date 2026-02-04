/* eslint-disable react/jsx-sort-props, import/order,  @typescript-eslint/consistent-type-imports, sort-imports */
"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@package/ui/dialog"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Spinner } from "@package/ui/spinner"
import { useToast } from "@package/ui/toast"
import { FarmType, EggSize, EggCategory } from "@package/db"
import { useTranslation } from "react-i18next"
import { PROVINCES_FORM_OPTIONS } from "@package/utils"

import { api } from "@/lib/trpc/react"

const PRODUCT_TYPES: { value: FarmType; label: string }[] = [
  { value: "CHICKEN", label: "Chicken" },
  { value: "EGG", label: "Egg" },
  { value: "MILK", label: "Milk" },
]

const EGG_SIZES: { value: EggSize; label: string }[] = [
  { value: "SMALL", label: "Small" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LARGE", label: "Large" },
  { value: "EXTRA_LARGE", label: "Extra Large" },
]

const EGG_CATEGORIES: { value: EggCategory; label: string }[] = [
  { value: "TABLE_EGGS", label: "Table Eggs" },
  { value: "HATCHING_EGGS", label: "Hatching Eggs" },
]

const WEIGHT_RANGES = [
  { value: "1-2kg", label: "1-2 kg" },
  { value: "2-3kg", label: "2-3 kg" },
  { value: "3-4kg", label: "3-4 kg" },
]

export function CreateFakeOrderDialog() {
  const [open, setOpen] = useState(false)
  const [numberOfOrders, setNumberOfOrders] = useState("1")
  const [productType, setProductType] = useState<FarmType>("CHICKEN")
  const [productSubType, setProductSubType] = useState("")
  const [quantity, setQuantity] = useState("")
  const [eggSize, setEggSize] = useState<EggSize | "">("")
  const [eggCategory, setEggCategory] = useState<EggCategory | "">("")
  const [weightRange, setWeightRange] = useState("")
  const [buyerPhone, setBuyerPhone] = useState("+923001234567")
  const [deliveryProvince, setDeliveryProvince] = useState("")
  const [deliveryDate, setDeliveryDate] = useState("")
  const [deliveryTimeSlotStart, setDeliveryTimeSlotStart] = useState("")
  const [deliveryTimeSlotEnd, setDeliveryTimeSlotEnd] = useState("")
  const [hasOwnVehicle, setHasOwnVehicle] = useState(false)

  const utils = api.useUtils()
  const { toast } = useToast()
  const { t } = useTranslation("common")

  const createMutation = api.admin.orders.createFakeOrder.useMutation({
    onSuccess: async () => {
      await utils.admin.orders.list.invalidate()
      toast({
        title: t("toast.ordersCreated"),
      })
      setOpen(false)
      resetForm()
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("toast.errorTitle"),
        description: error.message || t("toast.failedToCreateFakeOrder"),
      })
    },
  })

  const resetForm = () => {
    setNumberOfOrders("1")
    setProductType("CHICKEN")
    setProductSubType("")
    setQuantity("")
    setEggSize("")
    setEggCategory("")
    setWeightRange("")
    setBuyerPhone("+923001234567")
    setDeliveryProvince("")
    setDeliveryDate("")
    setDeliveryTimeSlotStart("")
    setDeliveryTimeSlotEnd("")
    setHasOwnVehicle(false)
  }

  const handleSubmit = () => {
    if (
      !deliveryDate ||
      !deliveryTimeSlotStart ||
      !deliveryTimeSlotEnd ||
      !deliveryProvince
    ) {
      toast({
        variant: "destructive",
        title: t("toast.errorTitle"),
        description: t("toast.fillRequiredFields"),
      })
      return
    }

    const numOrders = parseInt(numberOfOrders, 10)
    if (isNaN(numOrders) || numOrders < 1 || numOrders > 100) {
      toast({
        variant: "destructive",
        title: t("toast.errorTitle"),
        description: t("toast.ordersCountRange"),
      })
      return
    }

    // Convert deliveryDate to ISO string
    const deliveryDateObj = new Date(deliveryDate)
    const deliveryDateIso = deliveryDateObj.toISOString()

    createMutation.mutate({
      numberOfOrders: numOrders,
      productType,
      productSubType: productSubType || undefined,
      quantity,
      eggSize: eggSize || undefined,
      eggCategory: eggCategory || undefined,
      weightRangeInKgPerUnit: weightRange || undefined,
      buyerPhone,
      deliveryProvince,
      deliveryDate: deliveryDateIso,
      deliveryTimeSlotStart,
      deliveryTimeSlotEnd,
      hasOwnVehicle,
    })
  }

  const getSubtypes = () => {
    switch (productType) {
      case "CHICKEN":
        return [
          { value: "BROILER", label: "Broiler" },
          { value: "LAYER", label: "Layer" },
          { value: "DESI", label: "Desi" },
        ]
      case "EGG":
        return [
          { value: "TABLE_EGG", label: "Table Egg" },
          { value: "HATCHING_EGG", label: "Hatching Egg" },
        ]
      case "MILK":
        return [
          { value: "COW_MILK", label: "Cow Milk" },
          { value: "BUFFALO_MILK", label: "Buffalo Milk" },
        ]
      default:
        return []
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Create Fake Order</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Fake Orders</DialogTitle>
          <DialogDescription>
            Create fake orders to generate demand. Each order will have a random
            Pakistani name assigned as the buyer name.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Number of Orders */}
          <div className="space-y-2">
            <Label htmlFor="numberOfOrders">Number of Orders to Create *</Label>
            <Input
              id="numberOfOrders"
              type="number"
              min="1"
              max="100"
              value={numberOfOrders}
              onChange={(e) => setNumberOfOrders(e.target.value)}
              placeholder="1"
            />
            <p className="text-xs text-muted-foreground">
              Enter a number between 1 and 100. Each order will have a unique
              Pakistani buyer name.
            </p>
          </div>

          {/* Product Type */}
          <div className="space-y-2">
            <Label htmlFor="productType">Product Type *</Label>
            <Select
              value={productType}
              onValueChange={(value) => {
                setProductType(value as FarmType)
                setProductSubType("")
                setEggSize("")
                setEggCategory("")
                setWeightRange("")
              }}
            >
              <SelectTrigger id="productType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[100]">
                {PRODUCT_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Product Subtype */}
          <div className="space-y-2">
            <Label htmlFor="productSubType">Product Subtype *</Label>
            <Select value={productSubType} onValueChange={setProductSubType}>
              <SelectTrigger id="productSubType">
                <SelectValue placeholder="Select subtype" />
              </SelectTrigger>
              <SelectContent className="z-[100]">
                {getSubtypes().map((subtype) => (
                  <SelectItem key={subtype.value} value={subtype.value}>
                    {subtype.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity *</Label>
            <Input
              id="quantity"
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g., 250"
            />
          </div>

          {/* Egg-specific fields */}
          {productType === "EGG" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="eggSize">Egg Size</Label>
                <Select
                  value={eggSize}
                  onValueChange={(value) => setEggSize(value as EggSize)}
                >
                  <SelectTrigger id="eggSize">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent className="z-[100]">
                    {EGG_SIZES.map((size) => (
                      <SelectItem key={size.value} value={size.value}>
                        {size.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="eggCategory">Egg Category</Label>
                <Select
                  value={eggCategory}
                  onValueChange={(value) =>
                    setEggCategory(value as EggCategory)
                  }
                >
                  <SelectTrigger id="eggCategory">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="z-[100]">
                    {EGG_CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {/* Chicken-specific fields */}
          {productType === "CHICKEN" && (
            <div className="space-y-2">
              <Label htmlFor="weightRange">Weight Range</Label>
              <Select value={weightRange} onValueChange={setWeightRange}>
                <SelectTrigger id="weightRange">
                  <SelectValue placeholder="Select weight range" />
                </SelectTrigger>
                <SelectContent className="z-[100]">
                  {WEIGHT_RANGES.map((range) => (
                    <SelectItem key={range.value} value={range.value}>
                      {range.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Buyer Phone */}
          <div className="space-y-2">
            <Label htmlFor="buyerPhone">Buyer Phone *</Label>
            <Input
              id="buyerPhone"
              type="text"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              placeholder="+923001234567"
            />
          </div>

          {/* Delivery Location */}
          <div className="space-y-2">
            <Label htmlFor="deliveryProvince">Delivery Province *</Label>
            <Select
              value={deliveryProvince}
              onValueChange={setDeliveryProvince}
            >
              <SelectTrigger id="deliveryProvince">
                <SelectValue placeholder="Select Province" />
              </SelectTrigger>
              <SelectContent className="z-[100]">
                {PROVINCES_FORM_OPTIONS.map((province) => (
                  <SelectItem key={province.value} value={province.value}>
                    {t("provinces." + province.value, {
                      defaultValue: province.label,
                    })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              District, Tehsil, and Google Maps URL will be automatically
              generated for each order based on the selected province. Each
              order will have a unique random location to ensure variety.
            </p>
          </div>

          {/* Delivery Date */}
          <div className="space-y-2">
            <Label htmlFor="deliveryDate">Delivery Date *</Label>
            <Input
              id="deliveryDate"
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
            />
          </div>

          {/* Delivery Time Slot */}
          <div className="space-y-2">
            <Label htmlFor="deliveryTimeSlotStart">Delivery Time Start *</Label>
            <Input
              id="deliveryTimeSlotStart"
              type="text"
              value={deliveryTimeSlotStart}
              onChange={(e) => setDeliveryTimeSlotStart(e.target.value)}
              placeholder="e.g., 08:00AM"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="deliveryTimeSlotEnd">Delivery Time End *</Label>
            <Input
              id="deliveryTimeSlotEnd"
              type="text"
              value={deliveryTimeSlotEnd}
              onChange={(e) => setDeliveryTimeSlotEnd(e.target.value)}
              placeholder="e.g., 10:00PM"
            />
          </div>

          {/* Has Own Vehicle */}
          <div className="flex items-center space-x-2">
            <input
              id="hasOwnVehicle"
              type="checkbox"
              checked={hasOwnVehicle}
              onChange={(e) => setHasOwnVehicle(e.target.checked)}
              className="h-4 w-4"
            />
            <Label htmlFor="hasOwnVehicle">Buyer has own vehicle</Label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={createMutation.isPending}>
            {createMutation.isPending ? (
              <>
                <Spinner className="mr-2" />
                Creating...
              </>
            ) : (
              "Create Order"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
