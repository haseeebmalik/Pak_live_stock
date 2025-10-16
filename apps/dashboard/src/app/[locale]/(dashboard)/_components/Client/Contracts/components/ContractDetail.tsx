"use client"

import { useMemo, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { ArrowLeft } from "lucide-react"
import { useParams, useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import {
  getContractBadgeClass,
  getContractStatusText,
  getEffectiveContractStatus,
  isContractBidExpired,
} from "@/lib/buyerStatusAndDateUtils"
import {
  getBidsForContract,
  getContractById,
  getExtensionsForContract,
  MockContracts,
} from "@/lib/mock/contracts"

import { ContractActionButtons } from "./ContractActionButtons"
import { ContractCalendar } from "./ContractCalendar"
import { ContractCancellationSection } from "./ContractCancellationSection"
import { ContractExtensionSection } from "./ContractExtensionSection"
import { ContractInfoCard } from "./ContractInfoCard"
import { ContractTrackingHistory } from "./ContractTrackingHistory"
import { DeliveryAddressCard } from "./DeliveryAddressCard"
import { SellerInfoCard } from "../../Orders"

// Unused local types removed

// We'll derive details from centralized mock by route param

export function ContractDetail() {
  const router = useRouter()
  const params = useParams() as { contractId?: string }
  const { locale } = useLocale()
  const [showSchedule, setShowSchedule] = useState(false)

  // Get contract first to check if it exists
  const contractId = params.contractId ?? "CON-3003"
  const contract = useMemo(() => getContractById(contractId), [contractId])

  // All hooks must be called before any conditional returns
  const extensions = useMemo(() => {
    if (!contract) return []
    return getExtensionsForContract(contract.id)
  }, [contract])

  const activeBidsCount = useMemo(() => {
    if (!contract) return 0
    try {
      const bids = getBidsForContract(contract.id)
      return bids.filter((b) => {
        const isPending = b.status === "CONTRACT_BID_PENDING"
        const notExpired = !isContractBidExpired(b.expiresAt, b.createdAt)
        return isPending && notExpired
      }).length
    } catch {
      return 0
    }
  }, [contract])

  // Early return if contract not found - after all hooks are called
  if (!contract) {
    return (
      <div className="container mx-auto space-y-6 p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 size-4" /> Back
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-bold sm:text-2xl">
              Contract Not Found
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              The requested contract could not be found.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const effectiveStatus = getEffectiveContractStatus(
    contract.status,
    (contract as { expiresAtIso?: string }).expiresAtIso ?? contract.expiresAt,
    {
      currentEndDateIso: contract.endDate,
      extensionEndDateIso: contract.extensionEndDate,
    }
  )

  return (
    <div className="container mx-auto space-y-6 p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" /> Back
        </Button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <h1 className="truncate text-xl font-bold sm:text-2xl">
              {contract.id}
            </h1>
            <Badge
              className={`${getContractBadgeClass(effectiveStatus)} mb-2 w-fit shrink-0`}
            >
              {getContractStatusText(effectiveStatus)}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground sm:text-base">
            Contract overview and orders
          </p>
        </div>
      </div>

      {/* Action buttons placed directly under the status header */}
      <div className="flex flex-wrap gap-2">
        <ContractActionButtons
          activeBidsCount={activeBidsCount}
          contract={contract}
          locale={locale}
          router={router}
          setShowSchedule={setShowSchedule}
          showSchedule={showSchedule}
        />
      </div>

      {showSchedule && (
        <Card>
          <CardHeader>
            <CardTitle>Contract Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <ContractCalendar
              orders={[]}
              onOpenOrder={(orderId) =>
                router.push(`/${locale}/client/orders/${orderId}`)
              }
            />
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <ContractInfoCard contract={contract} />
        </div>

        <div className="space-y-6">
          <DeliveryAddressCard contract={contract} />

          {/* Seller Information - Show when effective status is confirmed and beyond, or when end date reached */}
          {contract.sellerInfo &&
            [
              "CONTRACT_CONFIRMED",
              "CONTRACT_ACTIVE",
              "CONTRACT_PAUSED",
              "CONTRACT_ENDED",
            ].includes(effectiveStatus) && (
              <SellerInfoCard sellerInfo={contract.sellerInfo} />
            )}
        </div>
      </div>

      {/* Always render tracking history last */}
      <ContractTrackingHistory
        tracking={{
          contractId: contract.id,
          status: contract.status,
          timeline: MockContracts.buildTimeline(contract.id),
          endDate: contract.endDate,
          extensionEndDate: contract.extensionEndDate,
          cancelledBy:
            contract.status === "CONTRACT_CANCELLED" ? "BUYER" : undefined,
          cancellationReason:
            contract.status === "CONTRACT_CANCELLED"
              ? "Buyer requested cancellation"
              : undefined,
          terminationReason:
            contract.status === "CONTRACT_TERMINATED"
              ? "Breach of terms"
              : undefined,
          cancelledAtStage: MockContracts.buildTimeline(contract.id)
            .cancelledAtStage,
        }}
      />

      {/* Contract Extension Section (only when effective status is confirmed/active) */}
      {(effectiveStatus === "CONTRACT_CONFIRMED" ||
        effectiveStatus === "CONTRACT_ACTIVE") && (
        <ContractExtensionSection
          contractEndDate={contract.endDate}
          contractStatus={effectiveStatus}
          extensionEndDate={contract.extensionEndDate}
          extensionRequestDeadline={contract.extensionRequestDeadline}
          isExtendable={contract.isExtendable}
          lastOrderDeliveryDate={contract.lastOrderDeliveryDate}
          maxExtensionDays={contract.maxExtensionDays}
          userRole="buyer" // This would come from user context in real app
          existingExtensions={extensions.map((ext) => ({
            id: ext.id,
            contractId: ext.contractId,
            extensionDays: ext.extensionDays,
            newEndDate: ext.extensionEndDate,
            reason: ext.reason ?? "",
            status: ext.status,
            requestedBy: ext.requestedBy,
            respondedBy: ext.respondedBy,
            responseReason: ext.responseReason,
            createdAt: ext.createdAt,
            respondedAt: ext.respondedAt,
            expiresAt: ext.expiresAt,
          }))}
          onRequestExtension={async () => Promise.resolve()}
          onRespondToExtension={async () => Promise.resolve()}
        />
      )}

      {/* Cancellation section at the very end; disabled when ended by date or terminal */}
      <ContractCancellationSection
        contractId={contract.id}
        status={effectiveStatus}
        onCancel={() => {}}
      />
    </div>
  )
}
