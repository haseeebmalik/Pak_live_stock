"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import { getSellerRecentContracts } from "@/lib/mock/seller/contracts"

import { SellerContractListItem } from "./SellerContractListItem"

const recentContracts = getSellerRecentContracts()

export function RecentContracts() {
  const router = useRouter()
  const { locale } = useLocale()

  const handleViewAllContracts = () => {
    router.push(`/${locale}/seller/contracts/all`)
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
            <SellerContractListItem
              key={contract.id}
              buyerLocation={contract.buyerLocation}
              createdAt={contract.createdAt}
              deliveryFrequency={contract.deliveryFrequency}
              expiresAt={contract.expiresAt}
              expiresAtIso={contract.expiresAtIso}
              id={contract.id}
              nextDelivery={contract.nextDelivery}
              offersCount={contract.offersCount}
              ordersGenerated={contract.ordersGenerated}
              period={contract.period}
              pricePerUnit={contract.pricePerUnit}
              productType={contract.productType}
              quantity={contract.quantity}
              status={contract.status}
              subtype={contract.subtype}
              timeSlot={contract.timeSlot}
              totalContractValue={contract.totalContractValue}
              totalOrderValue={contract.totalOrderValue}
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
