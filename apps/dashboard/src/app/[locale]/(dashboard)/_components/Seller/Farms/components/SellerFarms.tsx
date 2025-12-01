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
            className="bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100"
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
