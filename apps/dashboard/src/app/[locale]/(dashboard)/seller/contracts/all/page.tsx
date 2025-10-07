"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import { getSellerAllContracts } from "@/lib/mock/seller/contracts"

import { SellerContractListItem } from "../../../_components/Seller"

export default function AllSellerContractsPage() {
  const router = useRouter()
  const contracts = getSellerAllContracts()

  return (
    <div className="container mx-auto space-y-6 p-4">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" />
          Back to Dashboard
        </Button>
        <div>
          <h1 className="text-2xl font-bold">All Contracts</h1>
          <p className="text-muted-foreground">
            Review and manage all your seller contracts
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Contracts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {contracts.map((contract) => (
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
        </CardContent>
      </Card>
    </div>
  )
}
