import { DocsBody, DocsPage } from "fumadocs-ui/page"
import { notFound } from "next/navigation"

import type { Metadata } from "next"

import { legal } from "@/lib/fuma"

type Params = { params: { slug: string[] } }

export function generateStaticParams() {
  return legal.getPages().map((page) => ({
    slug: page.slugs,
  }))
}

export function generateMetadata({ params }: { params: { slug?: string[] } }) {
  const page = legal.getPage(params.slug)

  if (page == null) notFound()

  return {
    title: page.data.title,
    description: page.data.description,
  } satisfies Metadata
}

export default function LegalPage({ params }: Params) {
  const page = legal.getPage(params.slug)

  if (page == null || !page.data.published) {
    notFound()
  }

  const MDX = page.data.exports.default

  return (
    <DocsPage lastUpdate={page.data.updatedAt} toc={page.data.exports.toc}>
      <DocsBody>
        <h1>{page.data.title}</h1>
        <MDX />
      </DocsBody>
    </DocsPage>
  )
}
