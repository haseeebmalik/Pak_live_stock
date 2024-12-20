import { Button } from "@package/ui/button"
import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"
import Link from "next/link"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Not Found",
  description: "Not Found",
}

export default function NotFoundPage() {
  return (
    <Container className="space-y-2">
      <Typography variant="h1">Not Found</Typography>
      <Typography variant="lead">
        Could not find the requested resource.
      </Typography>
      <Button asChild>
        <Link href="/">Return Home</Link>
      </Button>
    </Container>
  )
}
