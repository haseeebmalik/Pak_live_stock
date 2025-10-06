import { Label } from "@package/ui/label"
import { AlertCircle } from "lucide-react"

import { formatCurrency } from "@/lib/sellerStatusAndDateUtils/dateUtils"

type ProfitabilityData = {
  profitabilityRating: string
  revenue: number
  estimatedCosts: number
  estimatedProfit: number
  profitMargin: number
}

type ProfitabilityAnalysisSectionProps = {
  profitability: ProfitabilityData
  getProfitabilityColor: () => string
}

export function ProfitabilityAnalysisSection({
  profitability,
  getProfitabilityColor,
}: ProfitabilityAnalysisSectionProps) {
  return (
    <div className={`rounded-lg border p-4 ${getProfitabilityColor()}`}>
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 size-5" />
        <div className="flex-1">
          <Label className="font-semibold">
            Profitability: {profitability.profitabilityRating}
          </Label>
          <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p>Revenue: {formatCurrency(profitability.revenue)}</p>
              <p>Est. Costs: {formatCurrency(profitability.estimatedCosts)}</p>
            </div>
            <div>
              <p>
                Est. Profit: {formatCurrency(profitability.estimatedProfit)}
              </p>
              <p>Margin: {profitability.profitMargin.toFixed(1)}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
