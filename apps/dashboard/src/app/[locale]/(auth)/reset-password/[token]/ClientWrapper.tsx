"use client"

import { PasswordResetVerify } from "../../_components/Auth/PasswordResetForm"
import { useSignIn } from "../../_hooks/useSignIn"

export function ClientWrapper({ token }: { token: string }) {
  const { handlePasswordReset } = useSignIn({ isSignUp: false })

  return <PasswordResetVerify token={token} onSubmit={handlePasswordReset} />
}
