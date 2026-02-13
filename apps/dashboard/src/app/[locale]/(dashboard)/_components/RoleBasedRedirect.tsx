/* eslint-disable import/order, sort-imports */
"use client"

import type { RoleTypes } from "@package/auth/types"
import { Spinner } from "@package/ui/spinner"

import { useAuthorization } from "@/hooks/useAuthorization"

import { BuyerDashboard } from "./Client/BuyerDashboard"
import { SellerDashboard } from "./Seller/SellerDashboard"

export function RoleBasedRedirect(): JSX.Element {
  const { role } = useAuthorization()

  // Show loading state while role is being determined
  if (!role) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Spinner className="size-8" />
      </div>
    )
  }

  // Map roles to dashboards for clearer, safer selection
  const roleToDashboard: Partial<Record<RoleTypes, JSX.Element>> = {
    CLIENT: <BuyerDashboard />,
    SELLER: <SellerDashboard />,
    ADMIN: <SellerDashboard />,
  }

  return roleToDashboard[role as RoleTypes] ?? <BuyerDashboard />
}
