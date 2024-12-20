import { headers } from "next/headers"

import type { MetadataRoute } from "next"

import { blog, docs, legal } from "@/lib/fuma"

export default function sitemap(): MetadataRoute.Sitemap {
  const headersList = headers()
  const domain = headersList.get("host") as string
  const baseUrl = `https://${domain}`

  const blogPosts = blog.getPages()
  const legalPages = legal.getPages()
  const docsPages = docs.getPages()

  const blogPostsSitemap = blogPosts
    .filter((post) => post.data.published)
    .map((post) => ({
      url: baseUrl + post.url,
      lastModified: post.data.updatedAt
        ? new Date(post.data.updatedAt)
        : new Date(),
    }))

  const legalPagesSitemap = legalPages
    .filter((post) => post.data.published)
    .map((post) => ({
      url: baseUrl + post.url,
      lastModified: post.data.updatedAt
        ? new Date(post.data.updatedAt)
        : new Date(),
    }))

  const docsPagesSitemap = docsPages.map((page) => ({
    url: baseUrl + page.url,
    lastModified: new Date(),
  }))

  // Add your site's URLs here to generate a sitemap
  return [
    {
      url: baseUrl,
      lastModified: new Date(),
    },
    ...blogPostsSitemap,
    ...legalPagesSitemap,
    ...docsPagesSitemap,
  ]
}
