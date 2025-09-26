"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@package/ui/dialog"
import { Label } from "@package/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Textarea } from "@package/ui/textarea"

import type { $Enums } from "@package/db"

type SimpleReportDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  orderId: string
  onSubmit: (payload: {
    category: $Enums.ReportCategory
    additionalInfo?: string
  }) => void
}

const CATEGORY_OPTIONS: Array<{ value: $Enums.ReportCategory; label: string }> =
  [
    { value: "QUALITY_ISSUE", label: "Quality issue" },
    { value: "DELIVERY_ISSUE", label: "Delivery issue" },
    { value: "QUANTITY_ISSUE", label: "Quantity issue" },
    { value: "PRICING_DISPUTE", label: "Pricing dispute" },
    { value: "COMMUNICATION", label: "Communication" },
    { value: "UNPROFESSIONAL", label: "Unprofessional conduct" },
    { value: "FRAUD_CONCERN", label: "Fraud concern" },
    { value: "POLICY_VIOLATION", label: "Policy violation" },
    { value: "PAYMENT_ISSUE", label: "Payment issue" },
    { value: "FALSE_CLAIMS", label: "False claims" },
    { value: "HARASSMENT", label: "Harassment" },
    { value: "NON_DELIVERY", label: "Non-delivery" },
    { value: "MISREPRESENTATION", label: "Misrepresentation" },
    { value: "CONTRACT_BREACH", label: "Contract breach" },
    { value: "OTHER", label: "Other" },
  ]

export function SimpleReportDialog({
  open,
  onOpenChange,
  orderId,
  onSubmit,
}: SimpleReportDialogProps): JSX.Element {
  const [category, setCategory] = useState<$Enums.ReportCategory | "">("")
  const [additionalInfo, setAdditionalInfo] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = () => {
    if (!category) return
    try {
      setSubmitting(true)
      onSubmit({
        category: category as $Enums.ReportCategory,
        additionalInfo: additionalInfo.trim() || undefined,
      })
      setAdditionalInfo("")
      setCategory("")
      onOpenChange(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Report an issue — Order {orderId}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={category}
              onValueChange={(v) => setCategory(v as $Enums.ReportCategory)}
            >
              <SelectTrigger className="w-full" id="category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {CATEGORY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="additionalInfo">Details (optional)</Label>
            <Textarea
              className="min-h-28"
              id="additionalInfo"
              maxLength={1000}
              placeholder="Describe the issue. Include any helpful details."
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
            />
            <div className="text-right text-xs text-muted-foreground">
              {additionalInfo.length}/1000
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              disabled={submitting}
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button disabled={!category || submitting} onClick={handleSubmit}>
              {submitting ? "Submitting..." : "Submit report"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
