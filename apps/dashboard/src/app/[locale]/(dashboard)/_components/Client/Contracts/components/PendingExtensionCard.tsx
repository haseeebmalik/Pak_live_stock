"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { CheckCircle, Clock, XCircle } from "lucide-react"

import type { $Enums } from "@package/db"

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

  const formatDateOnly = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(date)
  }

  const getStatusBadge = (status: ContractExtensionStatus) => {
    switch (status) {
      case "CONTRACT_EXTENSION_REQUESTED":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case "CONTRACT_EXTENSION_ACCEPTED":
        return <Badge className="bg-green-100 text-green-800">Accepted</Badge>
      case "CONTRACT_EXTENSION_REJECTED":
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>
      case "CONTRACT_EXTENSION_REQUEST_EXPIRED":
        return <Badge className="bg-gray-100 text-gray-800">Expired</Badge>
      case "CONTRACT_EXTENSION_REQUEST_WITHDRAWN":
        return <Badge className="bg-gray-100 text-gray-800">Withdrawn</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>
    }
  }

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
            {pendingExtension.requestedBy}
          </Badge>
        </div>
        <div className="text-sm">
          <span className="font-medium">Proposed New End Date:</span>{" "}
          {formatDateOnly(pendingExtension.newEndDate)}
        </div>
        <div className="text-sm">
          <span className="font-medium">Requested At:</span>{" "}
          {formatDate(pendingExtension.createdAt)}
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

      {pendingExtension.expiresAt && (
        <div className="text-xs text-muted-foreground">
          Expires: {formatDate(pendingExtension.expiresAt)}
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
    </div>
  )
}
