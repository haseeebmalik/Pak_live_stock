"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Progress } from "@package/ui/progress"
import {
  AlertTriangle,
  Clock,
  DollarSign,
  Target,
  Timer,
  TrendingUp,
} from "lucide-react"

import { formatCurrency } from "@/lib/sellerStatusAndDateUtils/dateUtils"

type ProfitabilityData = {
  revenue: number
  estimatedCosts: number
  estimatedProfit: number
  profitMargin: number
  profitabilityRating: "POOR" | "FAIR" | "GOOD" | "EXCELLENT"
}

type UrgencyData = {
  level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  timeRemaining: string
  shouldShowWarning: boolean
  warningMessage?: string
}

type OfferAnalyticsCardProps = {
  profitability: ProfitabilityData
  urgency: UrgencyData
}

export function OfferAnalyticsCard({
  profitability,
  urgency,
}: OfferAnalyticsCardProps) {
  const getProfitabilityColor = () => {
    switch (profitability.profitabilityRating) {
      case "EXCELLENT":
        return "text-green-600 bg-green-50 border-green-200"
      case "GOOD":
        return "text-blue-600 bg-blue-50 border-blue-200"
      case "FAIR":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "POOR":
        return "text-red-600 bg-red-50 border-red-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const getUrgencyColor = () => {
    switch (urgency.level) {
      case "CRITICAL":
        return "text-red-600 bg-red-50 border-red-200"
      case "HIGH":
        return "text-orange-600 bg-orange-50 border-orange-200"
      case "MEDIUM":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "LOW":
        return "text-green-600 bg-green-50 border-green-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const getProfitMarginProgress = () => {
    // Convert profit margin to a 0-100 scale for progress bar
    // Assuming 30% is excellent, 20% is good, 10% is fair, below 5% is poor
    const maxMargin = 30
    return Math.min((profitability.profitMargin / maxMargin) * 100, 100)
  }

  const getUrgencyProgress = () => {
    switch (urgency.level) {
      case "LOW":
        return 25
      case "MEDIUM":
        return 50
      case "HIGH":
        return 75
      case "CRITICAL":
        return 100
      default:
        return 0
    }
  }

  const getResponseTimeLabel = () => {
    if (urgency.level === "LOW") return "Relaxed"
    if (urgency.level === "MEDIUM") return "Moderate"
    if (urgency.level === "HIGH") return "Urgent"
    return "Critical"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="size-5" />
          Offer Analytics
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Profitability Analysis */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <TrendingUp className="size-4" />
              Profitability
            </Label>
            <Badge className={getProfitabilityColor()}>
              {profitability.profitabilityRating}
            </Badge>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Profit Margin</span>
              <span className="font-medium">
                {profitability.profitMargin.toFixed(1)}%
              </span>
            </div>
            <Progress className="h-2" value={getProfitMarginProgress()} />
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Revenue:</span>
                <span className="font-medium">
                  {formatCurrency(profitability.revenue)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Est. Costs:</span>
                <span className="font-medium">
                  {formatCurrency(profitability.estimatedCosts)}
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Est. Profit:</span>
                <span
                  className={`font-medium ${
                    profitability.estimatedProfit > 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {formatCurrency(profitability.estimatedProfit)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Urgency Analysis */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <Clock className="size-4" />
              Time Urgency
            </Label>
            <Badge className={getUrgencyColor()}>{urgency.level}</Badge>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Time Remaining</span>
              <span className="font-medium">{urgency.timeRemaining}</span>
            </div>
            <Progress className="h-2" value={getUrgencyProgress()} />
          </div>

          {urgency.shouldShowWarning && urgency.warningMessage && (
            <div className={`rounded-lg border p-3 ${getUrgencyColor()}`}>
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 size-4" />
                <p className="text-sm font-medium">{urgency.warningMessage}</p>
              </div>
            </div>
          )}
        </div>

        {/* Quick Insights */}
        <div className="rounded-lg bg-gray-50 p-3">
          <Label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <DollarSign className="size-4" />
            Quick Insights
          </Label>
          <div className="mt-2 space-y-1 text-xs text-gray-600">
            {profitability.profitMargin > 20 && (
              <p>✅ Excellent profit margin - very competitive offer</p>
            )}
            {profitability.profitMargin < 10 &&
              profitability.profitMargin > 5 && (
                <p>⚠️ Moderate profit margin - consider costs carefully</p>
              )}
            {profitability.profitMargin <= 5 && (
              <p>🚨 Low profit margin - review pricing strategy</p>
            )}
            {urgency.level === "CRITICAL" && (
              <p>🕐 Critical timing - respond immediately</p>
            )}
            {urgency.level === "HIGH" && (
              <p>⏰ High urgency - respond within next few hours</p>
            )}
          </div>
        </div>

        {/* Performance Indicators */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded border border-gray-200 bg-white p-2 text-center">
            <Timer className="mx-auto size-4 text-muted-foreground" />
            <p className="mt-1 text-xs font-medium">Response Time</p>
            <p className="text-xs text-muted-foreground">
              {getResponseTimeLabel()}
            </p>
          </div>

          <div className="rounded border border-gray-200 bg-white p-2 text-center">
            <TrendingUp className="mx-auto size-4 text-muted-foreground" />
            <p className="mt-1 text-xs font-medium">Profit Outlook</p>
            <p className="text-xs text-muted-foreground">
              {profitability.profitabilityRating.toLowerCase()}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
