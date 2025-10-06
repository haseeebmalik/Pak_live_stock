import { Label } from "@package/ui/label"

import { formatCurrency } from "@/lib/sellerStatusAndDateUtils/dateUtils"

type TotalImpactSummaryProps = {
  currentPrice: number
  buyerCounterPrice: number
  quantity: number
}

export function TotalImpactSummary({
  currentPrice,
  buyerCounterPrice,
  quantity,
}: TotalImpactSummaryProps) {
  const getComparisonColor = (diff: number) => {
    if (diff > 0) return "text-green-600"
    if (diff < 0) return "text-red-600"
    return "text-gray-600"
  }

  const totalDifference = (currentPrice - buyerCounterPrice) * quantity

  return (
    <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
      <Label className="text-sm font-semibold text-yellow-800">
        Total Order Impact
      </Label>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-sm text-yellow-700">New Total Amount:</span>
        <span className="text-lg font-bold text-yellow-900">
          {formatCurrency(currentPrice * quantity)}
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between">
        <span className="text-xs text-yellow-600">
          Difference from buyer&apos;s counter:
        </span>
        <span
          className={`text-xs font-medium ${getComparisonColor(totalDifference)}`}
        >
          {totalDifference > 0 ? "+" : ""}
          {formatCurrency(Math.abs(totalDifference))}
        </span>
      </div>
    </div>
  )
}
