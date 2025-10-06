"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import {
  getSellerContracts,
  type SellerContractListItem as SellerContract,
} from "@/lib/sellerStatusAndDateUtils"

import { SellerContractListItem } from "./SellerContractListItem"

export function SellerContracts() {
  const router = useRouter()
  const { locale } = useLocale()

  const handleViewAllContracts = () => {
    router.push(`/${locale}/supplier/contracts/all`)
  }

  const contracts = getSellerContracts()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>My Contracts</span>
          <Button
            onClick={() => router.push(`/${locale}/supplier/contracts/new`)}
          >
            Create Contract
          </Button>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Manage your contract bids and track contract performance
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {contracts.map((contract: SellerContract) => (
            <SellerContractListItem
              key={contract.id}
              bidsCount={contract.bidsCount}
              buyerLocation={contract.buyerLocation}
              createdAt={contract.createdAt}
              deliveryFrequency={contract.deliveryFrequency}
              expiresAt={contract.expiresAt}
              expiresAtIso={contract.expiresAtIso}
              id={contract.id}
              nextDelivery={contract.nextDelivery}
              ordersGenerated={contract.ordersGenerated}
              period={contract.period}
              pricePerUnit={contract.pricePerUnit}
              productType={contract.productType}
              quantity={contract.quantity}
              status={contract.status}
              subtype={contract.subtype}
              timeSlot={contract.timeSlot}
              totalContractValue={contract.totalContractValue}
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
