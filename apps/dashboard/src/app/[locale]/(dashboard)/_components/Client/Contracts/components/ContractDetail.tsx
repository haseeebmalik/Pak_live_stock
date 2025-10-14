"use client"

import { useMemo, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import {
  ArrowLeft,
  Bell,
  Calendar,
  CalendarCheck,
  Clock,
  DollarSign,
  MapPin,
  Package,
  TrendingUp,
} from "lucide-react"
import { useParams, useRouter } from "next/navigation"

import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime"

import { useLocale } from "@/hooks/useLocale"
import {
  formatDate,
  formatDateTime,
  formatTimeRange,
  getContractBadgeClass,
  getContractExpirationBanner,
  getContractStatusText,
  isContractBidExpired,
} from "@/lib/buyerStatusAndDateUtils"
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
import { SellerInfoCard } from "../../Orders"

// Extracted components to reduce JSX depth
function ContractInfoCard({ contract }: { contract: ContractDetails }) {
  // Centralized formatting for period and nextDelivery
  const formattedPeriod = (() => {
    const m = (contract.period || "").match(
      /^(\d{4}-\d{2}-\d{2})\s*→\s*(\d{4}-\d{2}-\d{2})$/
    )
    if (!m) return contract.period
    const [, start, end] = m
    return `${formatDate(start)} → ${formatDate(end)}`
  })()

  const formattedNextDelivery = (() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(contract.nextDelivery || "")) {
      return formatDate(contract.nextDelivery as string)
    }
    return contract.nextDelivery
  })()
  return (
    <Card className="group relative overflow-hidden border-l-4 border-l-primary/20 transition-all duration-200 hover:shadow-lg">
      {/* Background wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/60 via-slate-50/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-blue-100/15 to-slate-100/20" />

      <CardHeader className="relative z-10">
        <CardTitle className="flex items-center gap-3">
          <Package className="size-5 shrink-0 text-primary" />
          <span className="truncate text-base font-semibold sm:text-lg">
            {contract.productType} • {contract.quantity}
            <span className="ml-2 align-middle text-xs font-medium text-muted-foreground">
              (per order)
            </span>
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent className="relative z-10 space-y-6">
        {/* Expiration banner */}
        {(() => {
          const banner = getContractExpirationBanner(
            contract.status,
            contract.expiresAt,
            contract.expiresAtIso
          )
          if (!banner) return null
          return (
            <div
              className={`rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
            >
              {banner.label}{" "}
              {formatDateTime(contract.expiresAtIso ?? contract.expiresAt)}
            </div>
          )
        })()}

        {/* Key Information Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Pricing Information - Only show for confirmed contracts */}
          {contract.status !== "CONTRACT_PENDING" &&
            contract.status !== "CONTRACT_EXPIRED" && (
              <div className="space-y-3">
                <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <DollarSign className="size-4" />
                  Pricing Details
                </h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  {contract.pricePerUnit && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Price per unit:</span>
                      <span className="font-semibold text-foreground">
                        {contract.pricePerUnit}
                      </span>
                    </div>
                  )}
                  {contract.totalOrderValue && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Order Value:</span>
                      <span className="font-semibold text-foreground">
                        {contract.totalOrderValue}
                      </span>
                    </div>
                  )}
                  {contract.totalContractValue && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Total Contract:</span>
                      <span className="text-lg font-semibold text-foreground">
                        {contract.totalContractValue}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

          {/* Delivery Information */}
          <div className="space-y-3">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Calendar className="size-4" />
              Delivery Schedule
            </h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Clock className="size-4" />
                <span className="font-medium">Frequency:</span>
                <span className="text-foreground">
                  {contract.deliveryFrequency}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="size-4" />
                <span className="font-medium">Time Slot:</span>
                <span className="text-foreground">
                  {(() => {
                    const m = (contract.timeSlot || "").match(
                      /^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})(?:\s+([A-Za-z+/_-]+))?$/
                    )
                    if (!m) return contract.timeSlot
                    const [, start, end, tz] = m
                    return formatTimeRange(start, end, tz)
                  })()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="size-4" />
                <span className="font-medium">Period:</span>
                <span className="text-foreground">{formattedPeriod}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="size-4" />
                <span className="font-medium">Next Delivery:</span>
                <span className="text-foreground">{formattedNextDelivery}</span>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Additional Information */}
        <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" />
            <span className="font-medium">Transport:</span>
            <span className="text-foreground">
              {contract.hasOwnVehicle ? "Own Vehicle" : "Need Transport"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-muted-foreground" />
            <span className="font-medium">Orders Generated:</span>
            <span className="font-semibold text-foreground">
              {contract.ordersGenerated}
            </span>
          </div>
        </div>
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
      {contract.status === "CONTRACT_PENDING" && activeBidsCount > 0 && (
        <Button
          className="relative border-green-600 bg-green-600 text-white hover:border-green-700 hover:bg-green-700"
          size="sm"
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
      <Button
        size="sm"
        variant="outline"
        onClick={() => setShowSchedule(!showSchedule)}
      >
        <CalendarCheck className="mr-2 size-4" />{" "}
        {showSchedule ? "Hide" : "View Schedule Orders"}
      </Button>
    </div>
  )
}

function DeliveryAddressCard({ contract }: { contract: ContractDetails }) {
  return (
    <Card className="border-l-4 border-l-purple-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-pink-50 py-4">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-purple-900">
          <div className="rounded-full bg-purple-100 p-2">
            <MapPin className="size-6 text-purple-600" />
          </div>
          Delivery Address
        </CardTitle>
        <p className="ml-11 text-sm text-purple-700/80">
          Contract delivery location
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" />
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Delivery Address
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 p-3">
            <p className="text-sm font-medium text-gray-900">
              {contract.address}
            </p>
          </div>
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
              className={`${getContractBadgeClass(contract.status)} mb-2 w-fit shrink-0`}
            >
              {getContractStatusText(contract.status)}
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

          {/* Seller Information - Show when contract is confirmed and beyond */}
          {contract.sellerInfo &&
            [
              "CONTRACT_CONFIRMED",
              "CONTRACT_ACTIVE",
              "CONTRACT_PAUSED",
              "CONTRACT_ENDED",
            ].includes(contract.status) && (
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
