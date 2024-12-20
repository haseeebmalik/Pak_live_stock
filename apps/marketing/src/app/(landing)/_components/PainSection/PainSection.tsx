import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"

export function PainSection() {
  return (
    <Container className="flex flex-col items-center gap-5">
      <Typography className="text-center" variant="h2">
        Does this describe you?
      </Typography>
      <Typography className="max-w-[700px] text-center" variant={"body"}>
        To get people thinking about converting, we need to show them how their
        current way of doing things is causing them pain. We&rsquo;ll use words
        that stir up emotions and make visitors ask themselves: &rdquo;How can I
        make this better?&rdquo;
      </Typography>
    </Container>
  )
}
