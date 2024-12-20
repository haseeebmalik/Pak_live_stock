import { headers } from "next/headers"

import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  const headersList = headers()
  const domain = headersList.get("host") as string

  return {
    rules: {
      userAgent: "*",
      allow: ["/signin", "/signup"], // Allow only signin and signup
      disallow: "/", // Disallow everything else
    },
    sitemap: `https://${domain}/sitemap.xml`,
  }
}
