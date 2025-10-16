"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { CheckCircle, Clock, XCircle } from "lucide-react"

import type { $Enums } from "@package/db"

import {
  formatDate,
  formatDateTime,
  getContractExtensionBadgeClass,
  getContractExtensionExpirationBanner,
  getContractExtensionStatusText,
} from "@/lib/buyerStatusAndDateUtils"

type ContractExtensionStatus = $Enums.ContractExtensionStatus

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

type PendingExtensionCardProps = {
  pendingExtension: ContractExtensionData
  userRole: "buyer" | "seller"
  isResponding: string | null
  onRespondToExtension: (
    extensionId: string,
    action: "accept" | "reject",
    reason?: string
  ) => Promise<void>
}

export function PendingExtensionCard({
  pendingExtension,
  userRole,
  isResponding,
  onRespondToExtension,
}: PendingExtensionCardProps) {
  const formatDateTimeDisplay = (dateString: string) =>
    formatDateTime(dateString)
  const formatDateOnlyDisplay = (dateString: string) => formatDate(dateString)

  // Helper function to capitalize the role for display
  const getRequesterRole = (requestedBy: string): string => {
    // Capitalize the first letter of the role
    return requestedBy.charAt(0).toUpperCase() + requestedBy.slice(1)
  }

  const getStatusBadge = (status: ContractExtensionStatus) => {
    return (
      <Badge className={getContractExtensionBadgeClass(status)}>
        {getContractExtensionStatusText(status)}
      </Badge>
    )
  }

  const expirationBanner = getContractExtensionExpirationBanner(
    pendingExtension.status,
    undefined,
    pendingExtension.expiresAt
  )

  return (
    <div className="space-y-3 rounded-md border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="size-4 text-muted-foreground" />
          <span className="font-medium">Pending Extension Request</span>
        </div>
        {getStatusBadge(pendingExtension.status)}
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="text-sm">
          <span className="font-medium">Requested By:</span>{" "}
          <Badge className="ml-1 uppercase" variant="outline">
            {getRequesterRole(pendingExtension.requestedBy)}
          </Badge>
        </div>
        <div className="text-sm">
          <span className="font-medium">Proposed New End Date:</span>{" "}
          {formatDateOnlyDisplay(pendingExtension.newEndDate)}
        </div>
        <div className="text-sm">
          <span className="font-medium">Requested At:</span>{" "}
          {formatDateTimeDisplay(pendingExtension.createdAt)}
        </div>
      </div>
      {pendingExtension.reason && (
        <div className="text-sm">
          <span className="font-medium">Reason:</span>{" "}
          <span className="text-muted-foreground">
            {pendingExtension.reason}
          </span>
        </div>
      )}

      {!expirationBanner && pendingExtension.expiresAt && (
        <div className="text-xs text-muted-foreground">
          Expires: {formatDateTimeDisplay(pendingExtension.expiresAt)}
        </div>
      )}

      {pendingExtension.requestedBy !== userRole ? (
        <div className="flex gap-2 pt-2">
          <Button
            className="flex-1"
            disabled={isResponding === pendingExtension.id}
            variant="default"
            onClick={() => onRespondToExtension(pendingExtension.id, "accept")}
          >
            {isResponding === pendingExtension.id ? (
              "Processing..."
            ) : (
              <span className="inline-flex items-center gap-2">
                <CheckCircle className="size-4" /> Accept
              </span>
            )}
          </Button>
          <Button
            className="flex-1"
            disabled={isResponding === pendingExtension.id}
            variant="destructive"
            onClick={() => onRespondToExtension(pendingExtension.id, "reject")}
          >
            {isResponding === pendingExtension.id ? (
              "Processing..."
            ) : (
              <span className="inline-flex items-center gap-2">
                <XCircle className="size-4" /> Reject
              </span>
            )}
          </Button>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Awaiting the other party&apos;s response. Only one extension request
          can be open at a time.
        </p>
      )}

      {expirationBanner && (
        <div
          className={`rounded-md border p-2 text-xs ${expirationBanner.bannerClass}`}
        >
          <span className="font-medium">{expirationBanner.label}</span>{" "}
          <span>{expirationBanner.timeText}.</span>
        </div>
      )}
    </div>
  )
}
