"use client"

import { SellerOnly } from "../_components/RoleGuards"
import { SellerDashboard } from "../_components/Supplier"

export default function SellerDashboardPage() {
  return (
    <SellerOnly
      fallback={<div>Access denied. This section is for sellers only.</div>}
    >
      <SellerDashboard />
    </SellerOnly>
  )
}
