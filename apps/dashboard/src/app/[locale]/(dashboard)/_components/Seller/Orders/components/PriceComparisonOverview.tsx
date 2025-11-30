import { Label } from "@package/ui/label"

import { formatCurrency } from "@/lib/sellerStatusAndDateUtils/dateUtils"

type PriceComparisonOverviewProps = {
  originalOfferPrice: number
  buyerCounterPrice: number
  currentPrice: number
  unit: string
}

export function PriceComparisonOverview({
  originalOfferPrice,
  buyerCounterPrice,
  currentPrice,
  unit,
}: PriceComparisonOverviewProps) {
  return (
    <div className="grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-4 md:grid-cols-3">
      <div className="rounded-lg border border-gray-200 bg-white p-3 text-center">
        <Label className="text-xs font-medium uppercase tracking-wide text-gray-600">
          Your Original Offer
        </Label>
        <p className="mt-1 text-lg font-bold text-gray-800">
          {formatCurrency(originalOfferPrice)}
        </p>
        <p className="text-xs text-gray-500">/{unit}</p>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-100 p-3 text-center">
        <Label className="text-xs font-medium uppercase tracking-wide text-blue-700">
          Buyer&apos;s Counter
        </Label>
        <p className="mt-1 text-lg font-bold text-blue-800">
          {formatCurrency(buyerCounterPrice)}
        </p>
        <p className="text-xs text-blue-600">/{unit}</p>
      </div>

      <div className="rounded-lg border border-yellow-200 bg-yellow-100 p-3 text-center">
        <Label className="text-xs font-medium uppercase tracking-wide text-yellow-700">
          Your Counter Response
        </Label>
        <p className="mt-1 text-lg font-bold text-yellow-800">
          {formatCurrency(currentPrice)}
        </p>
        <p className="text-xs text-yellow-600">/{unit}</p>
      </div>
    </div>
  )
}
