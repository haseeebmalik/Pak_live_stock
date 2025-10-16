"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { MapPin } from "lucide-react"

import type { ContractDetails } from "@/lib/mock/contracts"

export function DeliveryAddressCard({
  contract,
}: {
  contract: ContractDetails
}) {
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
