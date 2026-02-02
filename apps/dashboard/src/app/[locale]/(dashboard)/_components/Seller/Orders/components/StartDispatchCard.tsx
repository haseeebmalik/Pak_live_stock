"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent } from "@package/ui/card"
import { Truck } from "lucide-react"
import { useTranslation } from "react-i18next"

type StartDispatchCardProps = {
  onStartDispatch: () => void
  hasDriverCode?: boolean
}

export function StartDispatchCard({
  onStartDispatch,
  hasDriverCode = false,
}: StartDispatchCardProps) {
  const { t } = useTranslation("orderDetail")

  if (hasDriverCode) {
    return null // Don't show if code already generated
  }

  return (
    <Card className="border-l-4 border-l-orange-500 shadow-lg">
      <CardContent className="p-6">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-full bg-orange-100 p-3">
              <Truck className="size-6 text-orange-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900">
                {t("seller.startDispatchCard.title")}
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                {t("seller.startDispatchCard.description")}
              </p>
            </div>
          </div>
          <Button
            className="shrink-0 bg-orange-500 text-white hover:bg-orange-600"
            size="lg"
            onClick={onStartDispatch}
          >
            {t("seller.startDispatchCard.button")}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
