import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { AlertTriangle, Calendar, XCircle } from "lucide-react"
import { useTranslation } from "react-i18next"

import { formatDateTimeConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

type OrderCancellationSectionProps = {
  cancelledAt?: string
  cancelledAtStage?: string
  cancellationReason?: string
}

export function OrderCancellationSection({
  cancelledAt,
  cancelledAtStage,
  cancellationReason,
}: OrderCancellationSectionProps) {
  const { t } = useTranslation("orderDetail")
  if (!cancelledAt) return null

  const getCancellationStageText = (stage?: string) => {
    switch (stage) {
      case "ORDER_PENDING":
        return t("seller.orderCancellationSection.stagePending")
      case "ORDER_CONFIRMED":
        return t("seller.orderCancellationSection.stageConfirmed")
      case "ORDER_DISPATCHED":
        return t("seller.orderCancellationSection.stageDispatched")
      case "ORDER_DELIVERED":
        return t("seller.orderCancellationSection.stageDelivered")
      default:
        return t("seller.orderCancellationSection.stageDefault")
    }
  }

  return (
    <Card className="border-l-4 border-l-red-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-red-50 to-rose-50 py-4">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-red-900">
          <div className="rounded-full bg-red-100 p-2">
            <XCircle className="size-6 text-red-600" />
          </div>
          {t("seller.orderCancellationSection.title")}
        </CardTitle>
        <p className="ml-11 text-sm text-red-700/80">
          {t("seller.orderCancellationSection.description")}
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Cancellation Status */}
          <div className="flex items-center gap-3">
            <Badge className="bg-red-100 px-3 py-1 font-semibold text-red-800 hover:bg-red-200">
              {t("seller.orderCancellationSection.orderCancelled")}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {t("seller.orderCancellationSection.cancelledOn", {
                date: formatDateTimeConsistent(cancelledAt),
              })}
            </span>
          </div>

          {/* Cancellation Stage */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-muted-foreground" />
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {t("seller.orderCancellationSection.cancellationStage")}
              </p>
            </div>
            <div className="text-sm text-foreground">
              {getCancellationStageText(cancelledAtStage)}
            </div>
          </div>

          {/* Cancellation Reason */}
          {cancellationReason && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="size-4 text-muted-foreground" />
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t("seller.orderCancellationSection.cancellationReason")}
                </p>
              </div>
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-sm text-gray-900">{cancellationReason}</p>
              </div>
            </div>
          )}

          {/* Additional Information */}
          <div className="rounded-lg bg-yellow-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-4 text-yellow-600" />
              <div>
                <h4 className="font-semibold text-yellow-800">
                  {t("seller.orderCancellationSection.importantTitle")}
                </h4>
                <p className="mt-1 text-sm text-yellow-700">
                  {t("seller.orderCancellationSection.importantDescription")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
