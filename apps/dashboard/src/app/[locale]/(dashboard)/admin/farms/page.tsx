import { AccessDenied, Authorization } from "@/components/Misc"
import { api } from "@/lib/trpc/server"

import { AdminFarmsContent } from "../_components/AdminFarms/AdminFarmsContent"

export default async function AdminFarmsPage() {
  const initialPaginatedFarms = await api.admin.farms.list({
    page: 1,
    limit: 10,
  })

  return (
    <Authorization
      allowedRoles={["ADMIN"]}
      forbiddenFallback={<AccessDenied />}
    >
      <AdminFarmsContent initialPaginatedFarmsData={initialPaginatedFarms} />
    </Authorization>
  )
}
