"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"

import { SellerFarmsList } from "./SellerFarmsList"

export function SellerFarms() {
  const router = useRouter()
  const { locale } = useLocale()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>My Farms</span>
          <Button
            className="bg-orange-600 text-white shadow hover:bg-orange-700"
            onClick={() => router.push(`/${locale}/seller/farms/new`)}
          >
            Add Farm
          </Button>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Manage your farms and track their performance
        </p>
      </CardHeader>
      <CardContent>
        <SellerFarmsList />
      </CardContent>
    </Card>
  )
}
