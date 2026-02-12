/* eslint-disable sort-imports*/
import { defaultLocale, locales, LOCALE_STORAGE_KEY } from "@package/utils"
import { NextResponse } from "next/server"

import type { NextRequest } from "next/server"

// Helper function to create redirect URL preserving query params and hash
function createRedirectUrl(req: NextRequest, newPathname: string): URL {
  const url = new URL(req.url)
  url.pathname = newPathname
  return url
}

// Helper to read a validated preferred locale from cookies
function getPreferredLocaleFromCookie(request: NextRequest): string | null {
  const fromCookie = request.cookies.get(LOCALE_STORAGE_KEY)?.value

  if (!fromCookie) return null

  return (locales as ReadonlyArray<string>).includes(fromCookie)
    ? fromCookie
    : null
}

// Helper function to get locale from pathname, with cookie fallback
function getLocaleFromPath(
  pathname: string,
  preferredLocale?: string | null
): string {
  const segments = pathname.split("/").filter(Boolean)
  const locale = segments[0]
  if ((locales as ReadonlyArray<string>).includes(locale)) {
    return locale
  }

  if (
    preferredLocale &&
    (locales as ReadonlyArray<string>).includes(preferredLocale)
  ) {
    return preferredLocale
  }

  return defaultLocale
}

// eslint-disable-next-line import/no-default-export
export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const preferredLocale = getPreferredLocaleFromCookie(request)

  // Handle locale redirection for root path
  if (pathname === "/") {
    return NextResponse.redirect(
      createRedirectUrl(
        request,
        `/${
          preferredLocale &&
          (locales as ReadonlyArray<string>).includes(preferredLocale)
            ? preferredLocale
            : defaultLocale
        }/`
      )
    )
  }

  // Get current locale from path (falling back to preferred cookie locale)
  const locale = getLocaleFromPath(pathname, preferredLocale)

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

  // All routes are public for marketing site
  return NextResponse.next()
}

// Match all request paths except for the ones starting with:
// - _next/static (static files)
// - _next/image (image optimization files)
// - favicon.ico (favicon file)
// - api/ (API routes)
export const config = {
  // Exclude static assets like PNG and SVG logos from middleware
  matcher: [
    "/((?!favicon.ico|logo.png|logo.svg|favicon-vitofarms.svg|icon.svg|_next/static|_next/image/|api/).*)",
  ],
}
