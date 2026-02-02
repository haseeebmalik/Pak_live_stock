/* eslint-disable import/order, sort-imports */
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { ExternalLink, X } from "lucide-react"

interface GovernmentPortalsProps {
  closable?: boolean
}

export function GovernmentPortals({
  closable = false,
}: GovernmentPortalsProps) {
  const { t } = useTranslation("dashboard")
  const [isDismissed, setIsDismissed] = useState(false)

  const handleClose = () => {
    setIsDismissed(true)
  }

  if (closable && isDismissed) {
    return null
  }

  return (
    <Card className="border-blue-200 bg-blue-50/30">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center text-lg">
              <ExternalLink className="mr-2 size-5 text-blue-600" />
              {t("governmentPortals.title")}
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("governmentPortals.description")}
            </p>
          </div>
          {closable && (
            <Button
              className="ml-4 size-8 shrink-0 rounded-full p-0 hover:bg-blue-100"
              variant="ghost"
              onClick={handleClose}
            >
              <X className="size-4 text-blue-600" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <a
            className="group inline-flex items-center justify-center rounded-lg border border-blue-200 bg-white px-4 py-3 text-sm font-medium text-blue-700 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
            href="https://lahore.punjab.gov.pk/poultry-rate-list"
            rel="noreferrer noopener"
            target="_blank"
          >
            <span>{t("governmentPortals.punjabPrices")}</span>
            <ExternalLink className="ml-2 size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <a
            className="group inline-flex items-center justify-center rounded-lg border border-blue-200 bg-white px-4 py-3 text-sm font-medium text-blue-700 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
            href="https://food.kp.gov.pk/page/price_list"
            rel="noreferrer noopener"
            target="_blank"
          >
            <span>{t("governmentPortals.kpPrices")}</span>
            <ExternalLink className="ml-2 size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <a
            className="group inline-flex items-center justify-center rounded-lg border border-blue-200 bg-white px-4 py-3 text-sm font-medium text-blue-700 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
            href="https://commissionerkarachi.gos.pk/karachi/pricelist"
            rel="noreferrer noopener"
            target="_blank"
          >
            <span>{t("governmentPortals.sindhPrices")}</span>
            <ExternalLink className="ml-2 size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </CardContent>
    </Card>
  )
}
