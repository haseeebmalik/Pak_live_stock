"use client"

type Props = {
  productLabel: string
  eggSizeLabel?: string
  quantityLabel: string
  marketRateLabel: string
  deliveryDateLabel: string
  estimatedCostLabel: string
}

export function OrderSummary({
  productLabel,
  eggSizeLabel,
  quantityLabel,
  marketRateLabel,
  deliveryDateLabel,
  estimatedCostLabel,
}: Props) {
  return (
    <div className="rounded-lg bg-muted/50 p-4">
      <h3 className="mb-2 font-semibold">Order Summary</h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span>Product:</span>
          <span>
            {productLabel}
            {eggSizeLabel ? ` (${eggSizeLabel})` : ""}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Quantity:</span>
          <span>{quantityLabel}</span>
        </div>
        <div className="flex justify-between">
          <span>Current Market Rate:</span>
          <span className="font-medium text-green-600">{marketRateLabel}</span>
        </div>
        <div className="flex justify-between">
          <span>Delivery Date:</span>
          <span>{deliveryDateLabel}</span>
        </div>
        <div className="flex justify-between border-t pt-2 text-base font-semibold">
          <span>Estimated Cost:</span>
          <span>{estimatedCostLabel}</span>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        * Final price will be determined through seller offers and negotiations.
        Market rates are updated daily.
      </p>
    </div>
  )
}
