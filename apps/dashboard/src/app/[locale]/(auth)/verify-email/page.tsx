import { Container } from "@package/ui/container"

import type { Metadata } from "next"

import { ClientWrapper } from "./ClientWrapper"

export const metadata: Metadata = {
  title: "Verify Email",
  description: "Verify your email address.",
}

interface VerifyEmailPageProps {
  searchParams: { token?: string }
}

export default function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  return (
    <Container className="flex flex-col items-center justify-center min-h-dynamic-screen">
      <ClientWrapper token={searchParams.token} />
    </Container>
  )
}
