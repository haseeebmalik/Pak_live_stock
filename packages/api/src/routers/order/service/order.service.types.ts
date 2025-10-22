import type { UserSession } from "@package/auth/types"
import type { OrderInput } from "@package/validations"

export type CreateOrderArgs = {
  input: OrderInput
  session: UserSession | undefined
}
