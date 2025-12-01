import { Card } from "@package/ui/card"
import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"

export function DemoSection() {
  return (
    <Container className="flex flex-col items-center justify-center">
      <Card className="flex aspect-video w-full flex-col items-center justify-center rounded bg-card p-5 py-36 md:w-3/5 md:p-44">
        <Typography className="text-center" variant="h2">
          Product tour: video
        </Typography>
        <Typography className="text-center" variant="body">
          Show a demo of your product. Show your USP&rsquo;s (Unique Selling
          Points)
        </Typography>
      </Card>
    </Container>
  )
}
