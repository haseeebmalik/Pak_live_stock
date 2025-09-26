"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { ExternalLink } from "lucide-react"

export function GovernmentPortals() {
  return (
    <Card className="border-blue-200 bg-blue-50/30">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center text-lg">
          <ExternalLink className="mr-2 size-5 text-blue-600" />
          Government Price Portals
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Access official government price data for market reference
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <a
            className="group inline-flex items-center justify-center rounded-lg border border-blue-200 bg-white px-4 py-3 text-sm font-medium text-blue-700 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
            href="https://lahore.punjab.gov.pk/poultry-rate-list"
            rel="noreferrer noopener"
            target="_blank"
          >
            <span>Punjab Prices</span>
            <ExternalLink className="ml-2 size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <a
            className="group inline-flex items-center justify-center rounded-lg border border-blue-200 bg-white px-4 py-3 text-sm font-medium text-blue-700 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
            href="https://food.kp.gov.pk/page/price_list"
            rel="noreferrer noopener"
            target="_blank"
          >
            <span>KP Prices</span>
            <ExternalLink className="ml-2 size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <a
            className="group inline-flex items-center justify-center rounded-lg border border-blue-200 bg-white px-4 py-3 text-sm font-medium text-blue-700 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
            href="https://commissionerkarachi.gos.pk/karachi/pricelist"
            rel="noreferrer noopener"
            target="_blank"
          >
            <span>Sindh Prices</span>
            <ExternalLink className="ml-2 size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
        <div className="mt-4 rounded-md bg-blue-100/50 p-3">
          <p className="text-xs text-blue-700">
            💡 <strong>Tip:</strong> Share the official government price portal
            links and we&apos;ll connect them here for easy access.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
