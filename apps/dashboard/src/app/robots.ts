import { headers } from "next/headers"
// import { locales } from "@package/utils"

import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  const headersList = headers()
  const domain = headersList.get("host") as string

  // Generate localized public routes
  // const allowedRoutes = locales.flatMap(locale => [
  //   `/${locale}/`, // Root route - listings page
  //   `/${locale}/signin`,
  //   `/${locale}/signup`,
  //   `/${locale}/error`
  // ])

  return {
    rules: {
      userAgent: "*",
      // allow: allowedRoutes, // Allow signin, signup, error for all locales
      // disallow: "/", // Disallow everything else
      disallow: ["/api/", "/admin/"], // adjust as needed
    },
    sitemap: `https://${domain}/sitemap.xml`,
  }
}
