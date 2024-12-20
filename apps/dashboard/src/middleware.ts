import { featureFlags } from "@package/utils"
import { NextResponse } from "next/server"
import { withAuth } from "next-auth/middleware"

// eslint-disable-next-line import/no-default-export
export default withAuth(
  (request) => {
    const isBanned = request.nextauth.token?.isBanned
    const hasOnboarded = featureFlags.onboardingFlow
      ? request.nextauth.token?.hasOnboarded
      : true

    if (isBanned && request.nextUrl.pathname !== "/banned") {
      return NextResponse.redirect(new URL("/banned", request.url))
    }

    if (
      !hasOnboarded &&
      request.nextUrl.pathname !== "/onboarding" &&
      request.nextUrl.pathname !== "/banned"
    ) {
      return NextResponse.redirect(new URL("/onboarding", request.url))
    }

    if (hasOnboarded && request.nextUrl.pathname === "/onboarding") {
      return NextResponse.redirect(new URL("/", request.url))
    }

    if (
      request.nextUrl.pathname === "/signin" ||
      request.nextUrl.pathname === "/signup"
    ) {
      return NextResponse.redirect(new URL("/", request.url))
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

// All routes are protected by default, requiring authentication. Except for the ones that are explicitly excluded below.
export const config = {
  /*
   * Match all request paths except for the ones starting with:
   * - _next/static (static files)
   * - _next/image (image optimization files)
   * - favicon.ico (favicon file)
   */
  matcher: [
    "/((?!favicon.ico|_next/static|_next/image/|signin|signup|api/).*)",
  ],
}
