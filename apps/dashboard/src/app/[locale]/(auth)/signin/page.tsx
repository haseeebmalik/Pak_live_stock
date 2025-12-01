import { Container } from "@package/ui/container"

import type { Metadata } from "next"

import { PostSigninRedirect } from "@/components/PostSigninRedirect/PostSigninRedirect"

import { Auth } from "../_components/Auth/Auth"

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in page.",
}

export default function SignInPage() {
  return (
    <>
      <PostSigninRedirect />
      <Container className="flex flex-col items-center justify-center px-6 min-h-dynamic-screen sm:px-4">
        <div className="w-full max-w-sm">
          <Auth />
        </div>
      </Container>
    </>
  )
}
