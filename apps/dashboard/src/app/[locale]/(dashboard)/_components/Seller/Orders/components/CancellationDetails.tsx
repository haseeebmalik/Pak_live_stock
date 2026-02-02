import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { AlertTriangle, Calendar, Clock, User } from "lucide-react"
import { useTranslation } from "react-i18next"

import {
  formatCurrency,
  formatDateTimeConsistent,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

type CancellationDetailsProps = {
  cancelledAt?: string
  cancelledBy?: string
  cancellationReason?: string
  refundStatus?: string
  refundAmount?: number
}

export function CancellationDetails({
  cancelledAt,
  cancelledBy,
  cancellationReason,
  refundStatus,
  refundAmount,
}: CancellationDetailsProps) {
  const { t } = useTranslation("orderDetail")
  if (!cancelledAt) return null

  const getRefundStatusColor = (status?: string) => {
    switch (status) {
      case "PROCESSED":
        return "bg-green-100 text-green-800"
      case "PENDING":
        return "bg-yellow-100 text-yellow-800"
      case "FAILED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Card className="border-l-4 border-l-red-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-red-50 to-rose-50 py-4">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-red-900">
          <div className="rounded-full bg-red-100 p-2">
            <AlertTriangle className="size-6 text-red-600" />
          </div>
          {t("seller.cancellationDetails.title")}
        </CardTitle>
        <p className="ml-11 text-sm text-red-700/80">
          {t("seller.cancellationDetails.description")}
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Cancellation Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="size-4 text-muted-foreground" />
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t("seller.cancellationDetails.cancelledOn")}
                </p>
              </div>
              <div className="text-sm font-semibold text-foreground">
                {formatDateTimeConsistent(cancelledAt)}
              </div>
            </div>

            {cancelledBy && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="size-4 text-muted-foreground" />
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {t("seller.cancellationDetails.cancelledBy")}
                  </p>
                </div>
                <div className="text-sm font-semibold text-foreground">
                  {cancelledBy}
                </div>
              </div>
            )}
          </div>

          {/* Cancellation Reason */}
          {cancellationReason && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-4 text-muted-foreground" />
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t("seller.cancellationDetails.cancellationReason")}
                </p>
              </div>
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-sm text-gray-900">{cancellationReason}</p>
              </div>
            </div>
          )}

          {/* Refund Information */}
          {(refundStatus || refundAmount) && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-muted-foreground" />
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t("seller.cancellationDetails.refundInformation")}
                </p>
              </div>
              <div className="rounded-lg bg-gray-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-900">
                    {t("seller.cancellationDetails.refundStatus")}
                  </span>
                  {refundStatus && (
                    <Badge className={getRefundStatusColor(refundStatus)}>
                      {refundStatus}
                    </Badge>
                  )}
                </div>
                {typeof refundAmount === "number" && (
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm text-gray-900">
                      {t("seller.cancellationDetails.refundAmount")}
                    </span>
                    <span className="text-sm font-semibold text-green-700">
                      {formatCurrency(refundAmount)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Contact Information */}
          <div className="rounded-lg bg-blue-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-4 text-blue-600" />
              <div>
                <h4 className="font-semibold text-blue-800">
                  {t("seller.cancellationDetails.needHelp")}
                </h4>
                <p className="mt-1 text-sm text-blue-700">
                  {t("seller.cancellationDetails.needHelpDescription")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
