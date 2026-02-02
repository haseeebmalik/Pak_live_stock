/* eslint-disable import/order, sort-imports */
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@package/ui/dialog"

type PaymentSuccessDialogProps = {
  billing?: string
}

export function PaymentSuccessDialog({ billing }: PaymentSuccessDialogProps) {
  const [openModal, setOpenModal] = useState(false)
  const { t } = useTranslation("dashboard")

  useEffect(() => {
    if (billing === "success") {
      setOpenModal(true)
    }
  }, [billing])

  return (
    <Dialog open={openModal} onOpenChange={setOpenModal}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("paymentSuccess.title")}</DialogTitle>
          <DialogDescription>
            {t("paymentSuccess.description")}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-start">
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              {t("close")}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
