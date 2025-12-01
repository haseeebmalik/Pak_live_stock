"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import { filterOutExpiredContracts } from "@/lib/buyerStatusAndDateUtils"
import { getRecentContracts } from "@/lib/mock/contracts"

import { ContractListItem } from "./ContractListItem"

const recentContracts = filterOutExpiredContracts(getRecentContracts())

export function RecentContracts() {
  const router = useRouter()
  const { locale } = useLocale()

  const handleViewAllContracts = () => {
    router.push(`/${locale}/client/contracts/all`)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Recent Contracts</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentContracts.map((contract) => (
            <ContractListItem
              key={contract.id}
              deliveryFrequency={contract.deliveryFrequency}
              id={contract.id}
              nextDelivery={contract.nextDelivery}
              offersCount={contract.offersCount}
              ordersGenerated={contract.ordersGenerated}
              period={contract.period}
              pricePerUnit={contract.pricePerUnit}
              productType={contract.productType}
              quantity={contract.quantity}
              status={contract.status}
              timeSlot={contract.timeSlot}
              totalContractValue={contract.totalContractValue}
              totalOrderValue={contract.totalOrderValue}
              {...(() => {
                function hasExpiryFields(
                  o: unknown
                ): o is { expiresAt?: string; expiresAtIso?: string } {
                  return (
                    typeof o === "object" &&
                    o != null &&
                    ("expiresAt" in (o as Record<string, unknown>) ||
                      "expiresAtIso" in (o as Record<string, unknown>))
                  )
                }
                const { expiresAt, expiresAtIso } = hasExpiryFields(contract)
                  ? contract
                  : ({} as { expiresAt?: string; expiresAtIso?: string })
                // Derive endDateIso from period string (YYYY-MM-DD → YYYY-MM-DD)
                const endDateIso = (() => {
                  const m = (contract.period || "").match(
                    /^(\d{4}-\d{2}-\d{2})\s*→\s*(\d{4}-\d{2}-\d{2})$/
                  )
                  if (!m) return undefined
                  const end = m[2]
                  // Use end-of-day for safety
                  return new Date(`${end}T23:59:59.999Z`).toISOString()
                })()
                return { expiresAt, expiresAtIso, endDateIso }
              })()}
            />
          ))}
        </div>
        <div className="mt-4 border-t pt-4">
          <Button
            className="w-full"
            variant="outline"
            onClick={handleViewAllContracts}
          >
            View All Contracts
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
