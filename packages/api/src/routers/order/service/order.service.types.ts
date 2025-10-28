import type { UserSession } from "@package/auth/types"
import type { CancelOrderInput, OrderInput } from "@package/validations"

export type CreateOrderArgs = {
  input: OrderInput
  session: UserSession | undefined
}

export type CancelOrderArgs = {
  input: CancelOrderInput
  session: UserSession | undefined
}
