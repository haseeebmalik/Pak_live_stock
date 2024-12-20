import { Button } from "@package/ui/button"
import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"

type CTASectionProps = {
  title: string
  text: string
  buttonLabel: string
}

export function CTASection({ title, text, buttonLabel }: CTASectionProps) {
  return (
    <Container className="flex flex-col items-center justify-center gap-10">
      <section className="flex flex-col gap-4">
        <Typography className="text-center" variant="h2">
          {title}
        </Typography>
        <Typography className="text-center" variant="body">
          {text}
        </Typography>
      </section>
      <Button className="w-fit px-10 py-5">{buttonLabel}</Button>
    </Container>
  )
}
