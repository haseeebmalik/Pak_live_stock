import { Card } from "@package/ui/card"
import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"

export function FeaturesSectionSmall() {
  const features = [
    {
      title: "Feature 1",
      text: "Text about it",
    },
    {
      title: "Feature 2",
      text: "Text about it",
    },
    {
      title: "Feature 3",
      text: "Text about it",
    },
  ]
  return (
    <Container className=" flex flex-col items-center justify-center gap-10">
      <Typography className="text-center" variant="h2">
        A title about these features
      </Typography>
      <section className="grid w-full gap-10 md:grid-cols-3">
        {features.map(({ title, text }, i) => (
          <Card key={`feature-${i}-${title}`} className="w-full p-5 md:p-10">
            <Typography variant="h3">{title}</Typography>
            <Typography variant="body">{text}</Typography>
          </Card>
        ))}
      </section>
    </Container>
  )
}
