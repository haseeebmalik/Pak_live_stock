"use client"

import { useState } from "react"

import { Alert, AlertDescription } from "@package/ui/alert"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { AlertTriangle, Calendar, Clock } from "lucide-react"

import type { $Enums } from "@package/db"

import { ExtensionForm } from "./ExtensionForm"
import { PendingExtensionCard } from "./PendingExtensionCard"

type ContractStatus = $Enums.ContractStatus
type ContractExtensionStatus = $Enums.ContractExtensionStatus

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
  status: ContractExtensionStatus
  requestedBy: string
  respondedBy?: string
  responseReason?: string
  createdAt: string
  respondedAt?: string
  expiresAt: string
}

type ContractExtensionSectionProps = {
  contractStatus: ContractStatus
  contractEndDate: string
  extensionEndDate?: string // If present, this is the current effective end date
  lastOrderDeliveryDate?: string
  isExtendable: boolean
  maxExtensionDays?: number
  extensionRequestDeadline?: string
  existingExtensions?: ContractExtensionData[]
  userRole: "buyer" | "seller" // To show appropriate messaging
  onRequestExtension: (data: ExtensionFormData) => Promise<void>
  onRespondToExtension: (
    extensionId: string,
    action: "accept" | "reject",
    reason?: string
  ) => Promise<void>
}

export function ContractExtensionSection({
  contractStatus,
  contractEndDate,
  extensionEndDate,
  lastOrderDeliveryDate,
  isExtendable,
  maxExtensionDays,
  extensionRequestDeadline,
  existingExtensions = [],
  userRole,
  onRequestExtension,
  onRespondToExtension,
}: ContractExtensionSectionProps) {
  const [isRequesting, setIsRequesting] = useState(false)
  const [isResponding, setIsResponding] = useState<string | null>(null)
  const [showExtensionForm, setShowExtensionForm] = useState(false)

  // Check if extension request is allowed
  const canRequestExtension = () => {
    if (!isExtendable) return false
    if (contractStatus !== "CONTRACT_ACTIVE") return false
    if (!lastOrderDeliveryDate) return false

    // Check if we're within the 24-hour window before last order delivery
    const now = new Date()
    const lastDelivery = new Date(lastOrderDeliveryDate)
    const deadline = new Date(lastDelivery.getTime() - 24 * 60 * 60 * 1000) // 24 hours before

    return now <= deadline
  }

  // Check if there's a pending extension request
  const pendingExtension = existingExtensions.find(
    (ext) => ext.status === "CONTRACT_EXTENSION_REQUESTED"
  )

  // Derived helper messages to avoid nested ternaries in JSX
  let pendingRequestInfo: string | null = null
  if (pendingExtension) {
    pendingRequestInfo =
      pendingExtension.requestedBy === userRole
        ? "You have a pending request. Wait for the other party to respond before creating a new one."
        : "There is a pending request from the other party. Please respond to it first."
  }

  let cannotRequestReason: string | null = null
  if (!pendingExtension && !canRequestExtension()) {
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

  const handleSubmitExtension = async (data: ExtensionFormData) => {
    setIsRequesting(true)
    try {
      await onRequestExtension(data)
      setShowExtensionForm(false)
    } catch (error) {
      // Swallow error in UI; surface via form message or toast in integration
    } finally {
      setIsRequesting(false)
    }
  }

  const handleRespondToExtension = async (
    extensionId: string,
    action: "accept" | "reject",
    reason?: string
  ) => {
    setIsResponding(extensionId)
    try {
      await onRespondToExtension(extensionId, action, reason)
    } catch (error) {
      // Swallow error in UI; surface via form message or toast in integration
    } finally {
      setIsResponding(null)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  // Get the effective end date (extensionEndDate if present, otherwise contractEndDate)
  const effectiveEndDate = extensionEndDate || contractEndDate

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="size-5" />
          Contract Extension
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Contract Information */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="size-4 text-muted-foreground" />
              <span className="font-medium">Contract End Date:</span>
              <span
                className={extensionEndDate ? "font-medium text-green-600" : ""}
              >
                {formatDate(effectiveEndDate)}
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
                <span>{formatDate(lastOrderDeliveryDate)}</span>
              </div>
            )}
          </div>

          {extensionRequestDeadline && (
            <div className="flex items-center gap-2 text-sm">
              <AlertTriangle className="size-4 text-orange-500" />
              <span className="font-medium">Extension Request Deadline:</span>
              <span className="text-orange-600">
                {formatDate(extensionRequestDeadline)}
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

        {/* Pending Extension (if any) */}
        {pendingExtension && (
          <PendingExtensionCard
            isResponding={isResponding}
            pendingExtension={pendingExtension}
            userRole={userRole}
            onRespondToExtension={handleRespondToExtension}
          />
        )}

        {/* Request Contract Extension - always visible */}
        <div className="space-y-4">
          {!showExtensionForm ? (
            <div className="space-y-2">
              <Button
                className="w-full"
                disabled={!canRequestExtension() || !!pendingExtension}
                onClick={() => setShowExtensionForm(true)}
              >
                Request Contract Extension
              </Button>
              {pendingExtension && (
                <p className="text-xs text-muted-foreground">
                  {pendingRequestInfo}
                </p>
              )}
              {!pendingExtension && !canRequestExtension() && (
                <p className="text-xs text-muted-foreground">
                  {cannotRequestReason}
                </p>
              )}
            </div>
          ) : (
            <ExtensionForm
              isRequesting={isRequesting}
              lastOrderDeliveryDate={lastOrderDeliveryDate}
              maxExtensionDays={maxExtensionDays}
              onCancel={() => setShowExtensionForm(false)}
              onSubmit={handleSubmitExtension}
            />
          )}
        </div>

        {/* Extension Rules */}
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
