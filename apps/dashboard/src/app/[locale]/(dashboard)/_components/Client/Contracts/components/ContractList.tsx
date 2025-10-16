"use client"

import { useMemo, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Separator } from "@package/ui/separator"
import { Activity, Bell, Calendar, Filter, Plus } from "lucide-react"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import {
  CONTRACT_STATUS_FILTER_OPTIONS,
  formatDate,
  formatDateTime,
  formatPeriodRangeString,
  formatTimeSlotString,
  getContractBadgeClass,
  getContractExpirationBanner,
  getContractStatusText,
  getEffectiveContractStatus,
} from "@/lib/buyerStatusAndDateUtils"
import { getAllContracts, getContractById } from "@/lib/mock/contracts"

import { ContractActionButtons } from "./ContractActionButtons"

const mockContracts = getAllContracts()

export function ContractList() {
  const router = useRouter()
  const { locale } = useLocale()
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")

  const filtered = useMemo(() => {
    return mockContracts.filter((c) => {
      const matchesStatus = statusFilter === "all" || c.status === statusFilter
      const q = searchQuery.trim().toLowerCase()
      const matchesSearch =
        q.length === 0 ||
        c.id.toLowerCase().includes(q) ||
        c.productType.toLowerCase().includes(q)
      return matchesStatus && matchesSearch
    })
  }, [statusFilter, searchQuery])

  // Removed getStatusBadge function - now using utility functions

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Contracts</h1>
          <p className="text-muted-foreground">
            Manage your long-term supply agreements and recurring deliveries
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() =>
              router.push(`/${locale}/client/contracts/activities`)
            }
          >
            <Activity className="mr-2 size-4" /> View Activities
          </Button>
          <Button
            onClick={() => router.push(`/${locale}/client/contracts/new`)}
          >
            <Plus className="mr-2 size-4" /> New Contract
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="size-5" /> Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Input
              className="max-w-sm"
              placeholder="Search by contract ID or product type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                {CONTRACT_STATUS_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Separator />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="size-4" />
            Showing {filtered.length} of {mockContracts.length} contracts
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Contracts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filtered.map((c) => {
              const fullContract = getContractById(c.id)
              return (
                <div key={c.id} className="rounded-lg border p-4">
                  <div className="mb-3 flex items-start justify-between">
                    <div>
                      <h4 className="text-lg font-semibold">{c.id}</h4>
                      <p className="text-sm text-muted-foreground">
                        {c.productType} • {c.quantity}{" "}
                        <span className="align-middle text-[10px] text-muted-foreground">
                          (per order)
                        </span>
                      </p>
                      {/* Hide per-order price details to keep list concise; available on detail page */}
                    </div>
                    <div className="text-right">
                      {c.totalContractValue &&
                        c.status !== "CONTRACT_PENDING" &&
                        c.status !== "CONTRACT_EXPIRED" && (
                          <p className="text-lg font-bold">
                            {c.totalContractValue}
                          </p>
                        )}
                      <div className="flex items-center justify-end gap-2">
                        <Badge className={getContractBadgeClass(c.status)}>
                          {getContractStatusText(c.status)}
                        </Badge>
                        {c.status === "CONTRACT_PENDING" &&
                        (c.bidsCount ?? 0) > 0 ? (
                          <span className="inline-flex items-center gap-1.5 rounded bg-green-200 px-2.5 py-0.5 text-[12px] font-semibold text-green-900 ring-1 ring-green-300">
                            <Bell className="size-3" />
                            {c.bidsCount} Bid{(c.bidsCount ?? 0) > 1 ? "s" : ""}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                    {(() => {
                      const effectiveStatus = getEffectiveContractStatus(
                        c.status,
                        c.expiresAtIso
                      )
                      let nextDeliveryDisplay = c.nextDelivery
                      if (effectiveStatus === "CONTRACT_EXPIRED") {
                        nextDeliveryDisplay = "N/A"
                      } else if (effectiveStatus === "CONTRACT_PENDING") {
                        nextDeliveryDisplay = "Awaiting confirmation"
                      }
                      return (
                        <>
                          <div>
                            <span className="font-medium">Frequency:</span>{" "}
                            {c.deliveryFrequency}
                          </div>
                          <div>
                            <span className="font-medium">Time Slot:</span>{" "}
                            {formatTimeSlotString(c.timeSlot)}
                          </div>
                          <div>
                            <span className="font-medium">Period:</span>{" "}
                            {formatPeriodRangeString(c.period)}
                          </div>
                          <div>
                            <span className="font-medium">Next Delivery:</span>{" "}
                            {(() => {
                              if (
                                /^\d{4}-\d{2}-\d{2}$/.test(nextDeliveryDisplay)
                              ) {
                                return formatDate(nextDeliveryDisplay)
                              }
                              return nextDeliveryDisplay
                            })()}
                          </div>
                        </>
                      )
                    })()}
                    {(() => {
                      const banner = getContractExpirationBanner(
                        c.status,
                        c.expiresAt,
                        c.expiresAtIso
                      )
                      if (!banner) return null
                      return (
                        <div
                          className={`mt-3 rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
                        >
                          {banner.label}{" "}
                          {formatDateTime(c.expiresAtIso ?? c.expiresAt)}.
                        </div>
                      )
                    })()}
                  </div>
                  <div className="mt-4">
                    {fullContract && (
                      <ContractActionButtons
                        activeBidsCount={c.bidsCount ?? 0}
                        contract={fullContract}
                        locale={locale}
                        router={router}
                        setShowSchedule={() => {}}
                        showSchedule={false}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
