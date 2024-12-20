import { Carousel, CarouselContent, CarouselItem } from "@package/ui/carousel"
import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"

import { featureGroupTwo } from "../../_config/features"
import { FeatureCard } from "../FeatureCard/FeatureCard"

export function FeatureSectionGrid() {
  return (
    <Container className="m-auto flex flex-col items-center px-0 md:px-10">
      <Typography className="mb-2 text-center" variant="h2">
        Features
      </Typography>
      <Typography className="mb-8 text-center" variant="body">
        Subtitle about the features
      </Typography>
      <section className="hide-scrollbar hidden  gap-10 overflow-x-auto md:grid md:grid-cols-2 ">
        {featureGroupTwo.map((feature) => (
          <FeatureCard
            key={feature.title}
            icon={feature.icon}
            text={feature.text}
            title={feature.title}
          />
        ))}
      </section>
      <Carousel className="w-full md:hidden">
        <CarouselContent className="px-5">
          {featureGroupTwo.map((feature) => (
            <CarouselItem key={feature.title} className="basis-5/6">
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                text={feature.text}
                title={feature.title}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </Container>
  )
}
