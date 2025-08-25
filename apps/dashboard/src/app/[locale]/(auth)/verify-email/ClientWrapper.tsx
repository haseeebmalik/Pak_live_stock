"use client"

import { EmailVerificationForm } from "../_components/Auth/EmailVerificationForm"

export function ClientWrapper({ token }: { token?: string }) {
  return <EmailVerificationForm token={token} />
}
