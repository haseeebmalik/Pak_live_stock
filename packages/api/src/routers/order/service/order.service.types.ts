import type { UserSession } from "@package/auth/types"
import type { ReportCategory, ReportStatus, ReportType } from "@package/db"
import type { CancelOrderInput, OrderInput } from "@package/validations"

export type CreateOrderArgs = {
  input: OrderInput
  session: UserSession | undefined
}

export type CancelOrderArgs = {
  input: CancelOrderInput
  session: UserSession | undefined
}

// Order Report service types
export type CreateReportArgs = {
  userId: string
  orderId: string
  reportType: ReportType
  category: ReportCategory
  reason: string
  additionalInfo?: string
}

export type CreateReportResponse = {
  id: string
  orderId: string
  reportType: ReportType
  category: ReportCategory
  reason: string
  additionalInfo?: string
  status: ReportStatus
  createdAt: string
  order: {
    id: string
    productType: string
    quantity: string
    status: string
  }
  reportedBy: {
    id: string
    name: string | null
    email: string | null
  }
  reportedAgainst: {
    id: string
    name: string | null
    email: string | null
  }
}
