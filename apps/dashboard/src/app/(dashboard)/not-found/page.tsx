import { Typography } from "@package/ui/typography"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Not Found",
  description: "Not Found",
}

export default function NotFoundPage() {
  return (
    <>
      <Typography variant="h1">Not Found</Typography>
      <Typography variant="lead">
        Could not find the requested resource.
      </Typography>
    </>
  )
}
