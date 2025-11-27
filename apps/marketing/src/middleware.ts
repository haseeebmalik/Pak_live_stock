import { defaultLocale, locales } from "@package/utils"
import { NextResponse } from "next/server"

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

// eslint-disable-next-line import/no-default-export
export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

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

  // All routes are public for marketing site
  return NextResponse.next()
}

// Match all request paths except for the ones starting with:
// - _next/static (static files)
// - _next/image (image optimization files)
// - favicon.ico (favicon file)
// - manifest.webmanifest (PWA manifest)
// - api/ (API routes)
export const config = {
  // Exclude static assets like PNG and SVG logos from middleware
  matcher: [
    "/((?!favicon.ico|logo.png|logo.svg|favicon-vitofarms.svg|icon.svg|manifest.webmanifest|_next/static|_next/image/|api/).*)",
  ],
}
