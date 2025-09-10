import { defaultLocale, featureFlags, locales } from "@package/utils"
import { NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"

import type { NextRequest } from "next/server"

// Helper function to create redirect URL preserving query params and hash
function createRedirectUrl(req: NextRequest, newPathname: string): URL {
  const url = new URL(req.url)
  url.pathname = newPathname
  return url
}

// Helper function to get locale from pathname
function getLocaleFromPath(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean)
  const locale = segments[0]
  return (locales as ReadonlyArray<string>).includes(locale)
    ? locale
    : defaultLocale
}

// Security-focused route validation

// eslint-disable-next-line import/no-default-export
export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Get auth token
  const token = await getToken({ req: request })

  // eslint-disable-next-line no-console
  console.log("🔄 MIDDLEWARE:", {
    pathname,
    hasToken: !!token,
    userAgent: request.headers.get("user-agent")?.substring(0, 50),
  })

  // Handle locale redirection for root path
  if (pathname === "/") {
    // eslint-disable-next-line no-console
    console.log("📍 ROOT REDIRECT: / → /${defaultLocale}/")
    return NextResponse.redirect(
      createRedirectUrl(request, `/${defaultLocale}/`)
    )
  }

  // Get current locale from path
  const locale = getLocaleFromPath(pathname)

  // If path doesn't start with a valid locale, redirect with locale
  const segments = pathname.split("/").filter(Boolean)
  if (
    !segments[0] ||
    !(locales as ReadonlyArray<string>).includes(segments[0])
  ) {
    // eslint-disable-next-line no-console
    console.log("🌐 LOCALE REDIRECT:", `${pathname} → /${locale}${pathname}`)
    return NextResponse.redirect(
      createRedirectUrl(request, `/${locale}${pathname}`)
    )
  }

  // Define route categories for security
  const publicRoutePatterns = [
    /^\/[^/]+\/signin$/, // Auth routes: /en/signin
    /^\/[^/]+\/signup$/, // Auth routes: /en/signup
    /^\/[^/]+\/reset-password$/, // Password reset request: /en/reset-password
    /^\/[^/]+\/reset-password\/[^/]+$/, // Password reset with token: /en/reset-password/[token]
    /^\/[^/]+\/verify-email$/, // Email verification: /en/verify-email
    /^\/[^/]+\/error$/, // Error routes: /en/error
  ]

  const protectedRoutePatterns = [
    /^\/[^/]+\/?$/, // Locale root routes: /en/, /ur/ (Dashboard home)
    /^\/[^/]+\/onboarding$/, // Onboarding routes: /en/onboarding
    /^\/[^/]+\/banned$/, // Banned routes: /en/banned
    /^\/[^/]+\/dashboard$/, // Dashboard routes: /en/dashboard
    /^\/[^/]+\/profile$/, // Profile routes: /en/profile
    /^\/[^/]+\/billing$/, // Billing routes: /en/billing
    /^\/[^/]+\/admin/, // Admin routes: /en/admin/*
    /^\/[^/]+\/feedback$/, // Feedback routes: /en/feedback
  ]

  const isPublicRoutePattern = publicRoutePatterns.some((pattern) =>
    pattern.test(pathname)
  )
  const isProtectedRoutePattern = protectedRoutePatterns.some((pattern) =>
    pattern.test(pathname)
  )

  // SECURITY: If route doesn't match any known pattern, treat as invalid
  if (!isPublicRoutePattern && !isProtectedRoutePattern) {
    // eslint-disable-next-line no-console
    console.log(
      "🚫 INVALID ROUTE - SECURITY REDIRECT:",
      `${pathname} → /${locale}/`
    )
    return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
  }

  // Handle public routes
  if (isPublicRoutePattern) {
    // eslint-disable-next-line no-console
    console.log("✅ PUBLIC ROUTE:", pathname)

    // If authenticated user visits signin/signup, redirect to listings
    if (
      token &&
      (pathname === `/${locale}/signin` || pathname === `/${locale}/signup`)
    ) {
      // eslint-disable-next-line no-console
      console.log("🔑 AUTH USER ON AUTH PAGE:", `${pathname} → /${locale}/`)
      return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
    }

    return NextResponse.next()
  }

  // SECURITY: For protected routes, ALWAYS check authentication first
  if (isProtectedRoutePattern) {
    if (!token) {
      // eslint-disable-next-line no-console
      console.log(
        "🔒 SECURITY: UNAUTH ACCESS TO PROTECTED ROUTE:",
        `${pathname} → /${locale}/signin`
      )
      return NextResponse.redirect(
        createRedirectUrl(request, `/${locale}/signin`)
      )
    }
  }

  // User is authenticated, check user state and permissions
  const isBanned = token?.isBanned
  const hasOnboarded = featureFlags.onboardingFlow ? token?.hasOnboarded : true
  const userRole = token?.role

  // eslint-disable-next-line no-console
  console.log("👤 USER STATE:", {
    pathname,
    hasToken: !!token,
    isBanned,
    hasOnboarded,
    role: userRole,
  })

  // SECURITY: Banned users can only access banned page
  if (isBanned && pathname !== `/${locale}/banned`) {
    // eslint-disable-next-line no-console
    console.log(
      "🔒 SECURITY: BANNED USER BLOCKED:",
      `${pathname} → /${locale}/banned`
    )
    return NextResponse.redirect(
      createRedirectUrl(request, `/${locale}/banned`)
    )
  }

  // SECURITY: Admin route protection
  if (pathname.match(/^\/[^/]+\/admin/)) {
    if (userRole !== "ADMIN") {
      // eslint-disable-next-line no-console
      console.log(
        "🔒 SECURITY: NON-ADMIN BLOCKED FROM ADMIN ROUTE:",
        `${pathname} → /${locale}/`
      )
      return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
    }
  }

  // SECURITY: Redirect users who haven't onboarded (except to allowed pages)
  if (
    !hasOnboarded &&
    pathname !== `/${locale}/onboarding` &&
    pathname !== `/${locale}/banned`
  ) {
    // eslint-disable-next-line no-console
    console.log(
      "🔒 SECURITY: NON-ONBOARDED USER REDIRECT:",
      `${pathname} → /${locale}/onboarding`
    )
    return NextResponse.redirect(
      createRedirectUrl(request, `/${locale}/onboarding`)
    )
  }

  // Redirect onboarded users from onboarding page
  if (hasOnboarded && pathname === `/${locale}/onboarding`) {
    // eslint-disable-next-line no-console
    console.log("✅ ONBOARDED REDIRECT:", `${pathname} → /${locale}/`)
    return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
  }

  // eslint-disable-next-line no-console
  console.log("✅ MIDDLEWARE PASS:", pathname)
  return NextResponse.next()
}

// Simple - no need for complex dynamic patterns

// All routes are protected by default, requiring authentication. Except for the ones that are explicitly excluded below.
export const config = {
  /*
   * Match all request paths except for the ones starting with:
   * - _next/static (static files)
   * - _next/image (image optimization files)
   * - favicon.ico (favicon file)
   * - api/ (API routes)
   * - signin, signup (auth routes) - for all locales
   * - Root routes (/) - for all locales
   */
  matcher: ["/((?!favicon.ico|_next/static|_next/image/|api/|^/$).*)"],
}
