import { Container } from "@package/ui/container"

import type { Metadata } from "next"

import { ClientWrapper } from "./ClientWrapper"

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Reset your password.",
}

export default function ResetPasswordVerifyPage({
  params,
}: {
  params: { token: string }
}) {
  return (
    <Container className="flex flex-col items-center justify-center min-h-dynamic-screen">
      <ClientWrapper token={params.token} />
    </Container>
  )
}
