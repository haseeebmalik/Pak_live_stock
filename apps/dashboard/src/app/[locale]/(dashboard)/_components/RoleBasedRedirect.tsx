/* eslint-disable import/order, sort-imports */
"use client"

import type { RoleTypes } from "@package/auth/types"
import { useTranslation } from "react-i18next"

import { useAuthorization } from "@/hooks/useAuthorization"

import { BuyerDashboard } from "./Client/BuyerDashboard"
import { SellerDashboard } from "./Seller/SellerDashboard"

export function RoleBasedRedirect(): JSX.Element {
  const { role } = useAuthorization()
  const { t } = useTranslation("dashboard")

  // Show loading state while role is being determined
  if (!role) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-8 animate-spin rounded-full border-b-2 border-gray-900" />
          <p className="text-sm text-muted-foreground">{t("loading")}</p>
        </div>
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
