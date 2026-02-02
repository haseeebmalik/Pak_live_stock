/* eslint-disable react/no-unescaped-entities */
/* eslint-disable react/jsx-max-depth */
"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@package/ui/alert-dialog"
import { Button } from "@package/ui/button"
import { CheckCircle, Clock } from "lucide-react"
import { useTranslation } from "react-i18next"

type SellerDeliveredCardProps = {
  isMarkingDelivered: boolean
  showDeliveredConfirmation: boolean
  onOpenChange: (open: boolean) => void
  onMarkDelivered: () => void
}

export function SellerDeliveredCard({
  isMarkingDelivered,
  showDeliveredConfirmation,
  onOpenChange,
  onMarkDelivered,
}: SellerDeliveredCardProps) {
  const { t } = useTranslation("orderDetail")
  return (
    <div className="rounded-lg border-2 border-orange-200 bg-white p-4 shadow-md">
      <div className="flex flex-col items-center text-center">
        <div className="mb-3 rounded-full bg-orange-100 p-2">
          <CheckCircle className="size-5 text-orange-600" />
        </div>
        <div className="w-full">
          <h4 className="mb-1 text-sm font-semibold text-orange-600">
            {t("seller.sellerDeliveredCard.title")}
          </h4>
          <p className="mb-3 text-sm text-orange-600">
            {t("seller.sellerDeliveredCard.description")}
          </p>
          <div className="flex justify-center">
            <AlertDialog
              open={showDeliveredConfirmation}
              onOpenChange={onOpenChange}
            >
              <AlertDialogTrigger asChild>
                <Button
                  className="w-full bg-orange-600 text-white shadow-md hover:bg-orange-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 md:w-auto md:px-8"
                  disabled={isMarkingDelivered}
                  size="sm"
                >
                  {isMarkingDelivered ? (
                    <>
                      <Clock className="mr-2 size-4 animate-spin" />
                      {t("seller.sellerDeliveredCard.markingAsDelivered")}
                    </>
                  ) : (
                    <>
                      <CheckCircle className="mr-2 size-4" />
                      {t("seller.sellerDeliveredCard.orderDelivered")}
                    </>
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-xl border-0 shadow-xl">
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <CheckCircle className="size-5 text-orange-600" />
                    {t("seller.sellerDeliveredCard.confirmTitle")}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {t("seller.sellerDeliveredCard.confirmDescription")}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-lg">
                    {t("seller.sellerDeliveredCard.cancel")}
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className="rounded-lg bg-orange-600 hover:bg-orange-700"
                    onClick={onMarkDelivered}
                  >
                    {t("seller.sellerDeliveredCard.confirmButton")}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </div>
  )
}
