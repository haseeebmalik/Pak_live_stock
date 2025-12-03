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

  // Get auth token with error handling
  let token
  try {
    token = await getToken({ req: request })
  } catch (_error) {
    // If token verification fails, treat as unauthenticated
    token = null
  }

  // production diagnostics removed

  // Handle locale redirection for root path
  if (pathname === "/") {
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
    return NextResponse.redirect(
      createRedirectUrl(request, `/${locale}${pathname}`)
    )
  }

  // Define route categories for security
  const publicRoutePatterns = [
    /^\/[^/]+\/signin$/, // Auth routes: /en/signin
    /^\/[^/]+\/signin\/orderId\/[^/]+\/[^/]+$/, // Marketing redirect: /en/signin/orderId/[orderId]/[action]
    /^\/[^/]+\/signup$/, // Auth routes: /en/signup
    /^\/[^/]+\/ref\/[^/]+$/, // Referral routes: /en/ref/[refCode]
    /^\/[^/]+\/reset-password$/, // Password reset request: /en/reset-password
    /^\/[^/]+\/reset-password\/[^/]+$/, // Password reset with token: /en/reset-password/[token]
    /^\/[^/]+\/verify-email$/, // Email verification: /en/verify-email
    /^\/[^/]+\/error$/, // Error routes: /en/error
    /^\/[^/]+\/transport\/verify\/[^/]+$/, // Transport verification: /en/transport/verify/[code]
  ]

  const protectedRoutePatterns = [
    /^\/[^/]+\/?$/, // Locale root routes: /en/, /ur/ (Dashboard home)
    /^\/[^/]+\/onboarding$/, // Onboarding routes: /en/onboarding
    /^\/[^/]+\/banned$/, // Banned routes: /en/banned
    /^\/[^/]+\/dashboard/, // Dashboard routes: /en/dashboard/*
    /^\/[^/]+\/profile$/, // Profile routes: /en/profile
    /^\/[^/]+\/admin/, // Admin routes: /en/admin/* (includes /admin/support, /admin/users, etc.)
    /^\/[^/]+\/feedback$/, // Feedback routes: /en/feedback
    /^\/[^/]+\/referrals/, // Referral routes: /en/referrals/*
    /^\/[^/]+\/service-fee/, // Service fee routes: /en/service-fee/*
    /^\/[^/]+\/not-found$/, // Custom 404 page: /en/not-found
    /^\/[^/]+\/client/, // Buyer-specific routes: /en/client/*
    /^\/[^/]+\/seller/, // Seller-specific routes: /en/seller/*
  ]

  const isPublicRoutePattern = publicRoutePatterns.some((pattern) =>
    pattern.test(pathname)
  )
  const isProtectedRoutePattern = protectedRoutePatterns.some((pattern) =>
    pattern.test(pathname)
  )

  // Define inaccessible/unused routes that should redirect to dashboard
  const inaccessibleRoutePatterns = [
    /^\/[^/]+\/billing$/, // Billing page - not ready for production
    /^\/[^/]+\/client\/contracts/, // Client contracts - not ready for production
    /^\/[^/]+\/seller\/contracts/, // Seller contracts - not ready for production
  ]

  const isInaccessibleRoute = inaccessibleRoutePatterns.some((pattern) =>
    pattern.test(pathname)
  )

  // SECURITY: Redirect inaccessible routes to dashboard
  if (isInaccessibleRoute) {
    return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
  }

  // SECURITY: If route doesn't match any known pattern, treat as invalid
  if (!isPublicRoutePattern && !isProtectedRoutePattern) {
    return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
  }

  // Handle public routes
  if (isPublicRoutePattern) {
    // public route

    // If authenticated user visits signin/signup, redirect to listings
    if (
      token &&
      (pathname === `/${locale}/signin` || pathname === `/${locale}/signup`)
    ) {
      return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
    }

    return NextResponse.next()
  }

  // SECURITY: For protected routes, ALWAYS check authentication first
  if (isProtectedRoutePattern) {
    if (!token) {
      return NextResponse.redirect(
        createRedirectUrl(request, `/${locale}/signin`)
      )
    }
  }

  // User is authenticated, check user state and permissions
  const isBanned = token?.isBanned
  const hasOnboarded = featureFlags.onboardingFlow ? token?.hasOnboarded : true
  const userRole = token?.role

  // user state diagnostics removed in production

  // SECURITY: Banned users can only access banned page
  if (isBanned && pathname !== `/${locale}/banned`) {
    return NextResponse.redirect(
      createRedirectUrl(request, `/${locale}/banned`)
    )
  }

  // SECURITY: Role-based route protection
  if (pathname.match(/^\/[^/]+\/admin/)) {
    if (userRole !== "ADMIN") {
      return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
    }
  }

  // SECURITY: Buyer-only route protection
  if (pathname.match(/^\/[^/]+\/client/)) {
    if (userRole !== "CLIENT") {
      return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
    }
  }

  // SECURITY: Seller-only route protection
  if (pathname.match(/^\/[^/]+\/seller/)) {
    if (userRole !== "SELLER") {
      return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
    }
  }

  // SECURITY: Service fee routes are seller-only (sellers pay service fees)
  if (pathname.match(/^\/[^/]+\/service-fee/)) {
    if (userRole !== "SELLER" && userRole !== "ADMIN") {
      return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
    }
  }

  // SECURITY: Redirect users who haven't onboarded (except to allowed pages)
  if (
    !hasOnboarded &&
    pathname !== `/${locale}/onboarding` &&
    pathname !== `/${locale}/banned`
  ) {
    return NextResponse.redirect(
      createRedirectUrl(request, `/${locale}/onboarding`)
    )
  }

  // Redirect onboarded users from onboarding page
  if (hasOnboarded && pathname === `/${locale}/onboarding`) {
    return NextResponse.redirect(createRedirectUrl(request, `/${locale}/`))
  }

  // middleware pass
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
   * - logo.png, logo.svg, favcon-192.svg, favicon-simple.svg, favicon-vitofarms.svg (logo files)
   * - api/ (API routes)
   * - signin, signup (auth routes) - for all locales
   * - Root routes (/) - for all locales
   */
  matcher: [
    "/((?!favicon.ico|logo.png|logo.svg|favicon-vitofarms.svg|_next/static|_next/image/|api/|^/$).*)",
  ],
}
