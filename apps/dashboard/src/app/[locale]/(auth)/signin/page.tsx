import { Container } from "@package/ui/container"

import type { Metadata } from "next"

import { Auth } from "../_components/Auth/Auth"

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in page.",
}

export default function SignInPage() {
  return (
    <Container className="flex flex-col items-center justify-center min-h-dynamic-screen">
      <Auth />
    </Container>
  )
}
