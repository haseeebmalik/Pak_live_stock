"use client"

import { useState } from "react"

import { Alert, AlertDescription } from "@package/ui/alert"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { AlertTriangle, Calendar, Clock } from "lucide-react"

import type { $Enums } from "@package/db"

import {
  canRequestContractExtension,
  getPendingContractExtension,
} from "@/lib/buyerStatusAndDateUtils"
import {
  formatDateConsistent,
  formatDateTimeConsistent,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

type ContractStatus = $Enums.ContractStatus

type ExtensionFormData = {
  extensionDays: number
  reason: string
}

type ContractExtensionData = {
  id: string
  contractId: string
  extensionDays: number
  newEndDate: string
  reason: string
  status: $Enums.ContractExtensionStatus
  requestedBy: string
  respondedBy?: string
  responseReason?: string
  createdAt: string
  respondedAt?: string
  expiresAt: string
}

type Props = {
  contractStatus: ContractStatus
  contractEndDate: string
  extensionEndDate?: string
  lastOrderDeliveryDate?: string
  isExtendable: boolean
  maxExtensionDays?: number
  extensionRequestDeadline?: string
  existingExtensions?: ContractExtensionData[]
  onRequestExtension: (data: ExtensionFormData) => Promise<void>
  onRespondToExtension: (
    extensionId: string,
    action: "accept" | "reject",
    reason?: string
  ) => Promise<void>
}

export function SellerContractExtensionSection({
  contractStatus,
  contractEndDate,
  extensionEndDate,
  lastOrderDeliveryDate,
  isExtendable,
  maxExtensionDays,
  extensionRequestDeadline,
  existingExtensions = [],
  onRequestExtension,
  onRespondToExtension,
}: Props) {
  const [isRequesting, setIsRequesting] = useState(false)
  const [isResponding, setIsResponding] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)

  const effectiveEndDate = extensionEndDate || contractEndDate

  const canRequest = canRequestContractExtension(
    contractStatus,
    lastOrderDeliveryDate,
    isExtendable
  )
  const pendingExtension = getPendingContractExtension(existingExtensions)

  let pendingRequestInfo: string | null = null
  if (pendingExtension) {
    pendingRequestInfo =
      pendingExtension.requestedBy === "seller"
        ? "You have a pending request. Wait for the other party to respond before creating a new one."
        : "There is a pending request from the other party. Please respond to it first."
  }

  let cannotRequestReason: string | null = null
  if (!pendingExtension && !canRequest) {
    if (!isExtendable) cannotRequestReason = "This contract is not extendable."
    else if (contractStatus !== "CONTRACT_ACTIVE")
      cannotRequestReason = "Only active contracts can be extended."
    else if (!lastOrderDeliveryDate)
      cannotRequestReason =
        "Cannot determine extension deadline without last order delivery date."
    else
      cannotRequestReason =
        "Must request at least 24 hours before the last order delivery time."
  }

  const handleSubmit = async (data: ExtensionFormData) => {
    setIsRequesting(true)
    try {
      await onRequestExtension(data)
      setShowForm(false)
    } finally {
      setIsRequesting(false)
    }
  }

  const handleRespond = async (id: string, action: "accept" | "reject") => {
    setIsResponding(id)
    try {
      await onRespondToExtension(id, action)
    } finally {
      setIsResponding(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="size-5" /> Contract Extension
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="size-4 text-muted-foreground" />
              <span className="font-medium">Contract End Date:</span>
              <span
                className={extensionEndDate ? "font-medium text-green-600" : ""}
              >
                {formatDateConsistent(effectiveEndDate)}
                {extensionEndDate && (
                  <span className="ml-1 text-xs text-green-500">
                    (Extended)
                  </span>
                )}
              </span>
            </div>
            {lastOrderDeliveryDate && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="size-4 text-muted-foreground" />
                <span className="font-medium">Last Order Delivery:</span>
                <span>{formatDateTimeConsistent(lastOrderDeliveryDate)}</span>
              </div>
            )}
          </div>

          {extensionRequestDeadline && (
            <div className="flex items-center gap-2 text-sm">
              <AlertTriangle className="size-4 text-orange-500" />
              <span className="font-medium">Extension Request Deadline:</span>
              <span className="text-orange-600">
                {formatDateTimeConsistent(extensionRequestDeadline)}
              </span>
            </div>
          )}

          {maxExtensionDays && (
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">Maximum Extension:</span>
              <span>{maxExtensionDays} days</span>
            </div>
          )}
        </div>

        {pendingExtension && (
          <div className="rounded-md border p-3 text-sm">
            <div className="mb-2 font-medium">Pending Extension</div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <div>
                <span className="font-medium">Requested by:</span>{" "}
                {pendingExtension.requestedBy}
              </div>
              <div>
                <span className="font-medium">Requested at:</span>{" "}
                {formatDateTimeConsistent(pendingExtension.createdAt)}
              </div>
              <div>
                <span className="font-medium">New End Date:</span>{" "}
                {formatDateConsistent(pendingExtension.newEndDate)}
              </div>
              <div>
                <span className="font-medium">Expires:</span>{" "}
                {formatDateTimeConsistent(pendingExtension.expiresAt)}
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                disabled={!!isResponding}
                onClick={() => handleRespond(pendingExtension.id, "accept")}
              >
                Accept
              </Button>
              <Button
                disabled={!!isResponding}
                variant="outline"
                onClick={() => handleRespond(pendingExtension.id, "reject")}
              >
                Reject
              </Button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {!showForm ? (
            <div className="space-y-2">
              <Button
                className="w-full"
                disabled={!canRequest || !!pendingExtension}
                onClick={() => setShowForm(true)}
              >
                Request Contract Extension
              </Button>
              {pendingExtension && (
                <p className="text-xs text-muted-foreground">
                  {pendingRequestInfo}
                </p>
              )}
              {!pendingExtension && !canRequest && (
                <p className="text-xs text-muted-foreground">
                  {cannotRequestReason}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                <input
                  className="rounded border p-2"
                  id="ext-days"
                  max={maxExtensionDays ?? 365}
                  min={1}
                  placeholder="Extension days"
                  type="number"
                />
                <input
                  className="rounded border p-2"
                  id="ext-reason"
                  placeholder="Reason (optional)"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  disabled={isRequesting}
                  onClick={async () => {
                    const daysEl = document.getElementById(
                      "ext-days"
                    ) as HTMLInputElement | null
                    const reasonEl = document.getElementById(
                      "ext-reason"
                    ) as HTMLInputElement | null
                    const extensionDays = Math.max(
                      1,
                      Math.min(
                        Number(daysEl?.value || 0),
                        maxExtensionDays ?? 365
                      )
                    )
                    const reason = reasonEl?.value || ""
                    await handleSubmit({ extensionDays, reason })
                  }}
                >
                  Submit
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
              <Alert>
                <AlertDescription className="text-xs text-muted-foreground">
                  Only one extension request at a time. Request at least 24
                  hours before last delivery.
                </AlertDescription>
              </Alert>
            </div>
          )}
        </div>

        <Alert>
          <AlertTriangle className="size-4" />
          <AlertDescription>
            <div className="space-y-1 text-sm">
              <p>
                <strong>Rules:</strong> Only one extension request at a time.
                Both parties can request; the other must accept or reject before
                creating a new request.
              </p>
              <p>
                <strong>Timing:</strong> Request at least 24 hours before last
                delivery. Extensions start the day after last delivery.
              </p>
            </div>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
