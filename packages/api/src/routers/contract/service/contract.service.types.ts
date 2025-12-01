import type { UserSession } from "@package/auth/types"
import type { ContractInput } from "@package/validations"

export type CreateContractArgs = {
  input: ContractInput
  session: UserSession | undefined
}
