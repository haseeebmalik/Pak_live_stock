"use client"

import { useMemo, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { ArrowLeft, Bell, CalendarCheck } from "lucide-react"
import { useParams, useRouter } from "next/navigation"

import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime"

import { useLocale } from "@/hooks/useLocale"
import {
  type ContractDetails,
  getBidsForContract,
  getContractById,
  getExtensionsForContract,
  MockContracts,
} from "@/lib/mock/contracts"

import { ContractCalendar } from "./ContractCalendar"
import { ContractCancellationSection } from "./ContractCancellationSection"
import { ContractExtensionSection } from "./ContractExtensionSection"
import { ContractTrackingHistory } from "./ContractTrackingHistory"

// Extracted components to reduce JSX depth
function ContractInfoCard({
  contract,
  statusBadge,
}: {
  contract: ContractDetails
  statusBadge: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>
            {contract.productType} • {contract.quantity}
          </span>
          <Badge className={statusBadge}>
            {MockContracts.getEffectiveContractStatus(contract)}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
          {contract.pricePerUnit &&
            contract.status !== "CONTRACT_PENDING" &&
            contract.status !== "CONTRACT_EXPIRED" && (
              <div>
                <span className="font-medium">Price:</span>{" "}
                {contract.pricePerUnit}
              </div>
            )}
          {contract.totalContractValue &&
            contract.status !== "CONTRACT_PENDING" &&
            contract.status !== "CONTRACT_EXPIRED" && (
              <div>
                <span className="font-medium">Total Value:</span>{" "}
                {contract.totalContractValue}
              </div>
            )}
          <div>
            <span className="font-medium">Frequency:</span>{" "}
            {contract.deliveryFrequency}
          </div>
          <div>
            <span className="font-medium">Time Slot:</span> {contract.timeSlot}
          </div>
          <div>
            <span className="font-medium">Period:</span> {contract.period}
          </div>
          <div>
            <span className="font-medium">Next Delivery:</span>{" "}
            {contract.nextDelivery}
          </div>
          <div>
            <span className="font-medium">Transport:</span>{" "}
            {contract.hasOwnVehicle ? "Own Vehicle" : "Need Transport"}
          </div>
        </div>
        <Separator />
      </CardContent>
    </Card>
  )
}

function ContractActionButtons({
  showSchedule,
  setShowSchedule,
  contract,
  activeBidsCount,
  locale,
  router,
}: {
  showSchedule: boolean
  setShowSchedule: (show: boolean) => void
  contract: ContractDetails
  activeBidsCount: number
  locale: string
  router: AppRouterInstance
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size="sm"
        variant="outline"
        onClick={() => setShowSchedule(!showSchedule)}
      >
        <CalendarCheck className="mr-2 size-4" />{" "}
        {showSchedule ? "Hide" : "View"} Schedule
      </Button>
      {contract.status === "CONTRACT_PENDING" && activeBidsCount > 0 && (
        <Button
          className="relative border-green-600 bg-green-600 text-white hover:border-green-700 hover:bg-green-700"
          onClick={() =>
            router.push(`/${locale}/client/contracts/${contract.id}/negotiate`)
          }
        >
          <span className="relative mr-2 inline-flex">
            <Bell className="size-4" />
            <span className="absolute -right-2 -top-2 inline-flex items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-4 text-white">
              {activeBidsCount}
            </span>
          </span>
          View all bids
        </Button>
      )}
    </div>
  )
}

function DeliveryAddressCard({ contract }: { contract: ContractDetails }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Delivery Address</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border p-3 text-sm text-muted-foreground">
          {contract.address}
        </div>
      </CardContent>
    </Card>
  )
}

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
      const now = Date.now()
      return bids.filter((b) => {
        const isPending = b.status === "CONTRACT_BID_PENDING"
        const exp = new Date(b.expiresAt).getTime()
        const created = new Date(b.createdAt).getTime()
        return isPending && created < exp && now < exp
      }).length
    } catch {
      return 0
    }
  }, [contract])

  const statusBadge = useMemo(() => {
    if (!contract) return "bg-gray-100 text-gray-800"
    const s = MockContracts.getEffectiveContractStatus(contract)
    if (s === "CONTRACT_ACTIVE") return "bg-green-100 text-green-800"
    if (s === "CONTRACT_CONFIRMED") return "bg-blue-100 text-blue-800"
    if (s === "CONTRACT_PAUSED") return "bg-yellow-100 text-yellow-800"
    if (s === "CONTRACT_CANCELLED") return "bg-red-100 text-red-800"
    return "bg-gray-100 text-gray-800"
  }, [contract])

  // Early return if contract not found - after all hooks are called
  if (!contract) {
    return (
      <div className="container mx-auto space-y-6 p-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" /> Back
        </Button>
        <p className="text-muted-foreground">Contract not found.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto space-y-6 p-4">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" /> Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{contract.id}</h1>
          <p className="text-muted-foreground">Contract overview and orders</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <ContractInfoCard contract={contract} statusBadge={statusBadge} />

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
        </div>

        <div className="space-y-6">
          <DeliveryAddressCard contract={contract} />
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

      {/* Contract Extension Section (only for confirmed/active contracts) */}
      {(contract.status === "CONTRACT_CONFIRMED" ||
        contract.status === "CONTRACT_ACTIVE") && (
        <ContractExtensionSection
          contractEndDate={contract.endDate}
          contractStatus={contract.status}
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

      {/* Cancellation section at the very end; always enabled with guidance */}
      <ContractCancellationSection
        contractId={contract.id}
        status={contract.status}
        onCancel={() => {}}
      />
    </div>
  )
}
