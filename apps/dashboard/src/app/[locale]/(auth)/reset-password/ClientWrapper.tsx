"use client"

import { PasswordResetRequest } from "../_components/Auth/PasswordResetForm"
import { useSignIn } from "../_hooks/useSignIn"

export function ClientWrapper() {
  const { handlePasswordResetRequest } = useSignIn({ isSignUp: false })

  return <PasswordResetRequest onSubmit={handlePasswordResetRequest} />
}
