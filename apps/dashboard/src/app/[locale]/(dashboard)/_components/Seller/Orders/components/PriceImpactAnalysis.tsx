import { Label } from "@package/ui/label"
import { TrendingDown, TrendingUp } from "lucide-react"

type PriceImpactAnalysisProps = {
  vsBuyerDiff: number
  vsBuyerPercent: number
  vsOriginalDiff: number
  vsOriginalPercent: number
}

export function PriceImpactAnalysis({
  vsBuyerDiff,
  vsBuyerPercent,
  vsOriginalDiff,
  vsOriginalPercent,
}: PriceImpactAnalysisProps) {
  const getComparisonColor = (diff: number) => {
    if (diff > 0) return "text-green-600"
    if (diff < 0) return "text-red-600"
    return "text-gray-600"
  }

  const getComparisonIcon = (diff: number) => {
    if (diff > 0) return <TrendingUp className="size-4" />
    if (diff < 0) return <TrendingDown className="size-4" />
    return null
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
        <Label className="text-xs uppercase tracking-wide text-blue-700">
          vs Buyer&apos;s Counter
        </Label>
        <div className="mt-1 flex items-center gap-2">
          {getComparisonIcon(vsBuyerDiff)}
          <span
            className={`text-sm font-bold ${getComparisonColor(vsBuyerDiff)}`}
          >
            {vsBuyerDiff > 0 ? "+" : ""}
            PKR {Math.abs(vsBuyerDiff).toLocaleString()}
          </span>
          <span className="text-xs text-blue-600">
            ({vsBuyerPercent > 0 ? "+" : ""}
            {vsBuyerPercent.toFixed(1)}%)
          </span>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
        <Label className="text-xs uppercase tracking-wide text-gray-600">
          vs Your Original Offer
        </Label>
        <div className="mt-1 flex items-center gap-2">
          {getComparisonIcon(vsOriginalDiff)}
          <span
            className={`text-sm font-bold ${getComparisonColor(vsOriginalDiff)}`}
          >
            {vsOriginalDiff > 0 ? "+" : ""}
            PKR {Math.abs(vsOriginalDiff).toLocaleString()}
          </span>
          <span className="text-xs text-gray-600">
            ({vsOriginalPercent > 0 ? "+" : ""}
            {vsOriginalPercent.toFixed(1)}%)
          </span>
        </div>
      </div>
    </div>
  )
}
