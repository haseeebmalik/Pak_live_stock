import { Card } from "@package/ui/card"
import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"

export function SocialProofSection() {
  return (
    <>
      <Container className=" flex flex-col items-center justify-center gap-14">
        <Typography className="text-center" variant="h2">
          Don&apos;t just take our word for it
        </Typography>

        <section className="flex w-full flex-col justify-center gap-5 md:flex-row">
          <Card className="w-full flex-1 bg-card p-10 py-16 text-center">
            social proof
          </Card>
          <Card className="w-full flex-1 bg-card p-10 py-16 text-center">
            social proof
          </Card>
          <Card className="w-full flex-1 bg-card p-10 py-16 text-center">
            social proof
          </Card>
        </section>
      </Container>
    </>
  )
}
