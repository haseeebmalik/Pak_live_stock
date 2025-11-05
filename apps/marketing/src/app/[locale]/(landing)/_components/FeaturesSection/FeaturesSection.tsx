"use client"

import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"
import { Backpack } from "lucide-react"
import Image from "next/image"

import { featureGroupOne } from "../../_config/features"
import { FeatureAccordion } from "../FeatureAccordion/FeatureAccordion"

type FeaturesSectionProps = {
  imageSide?: "left" | "right"
}

export function FeaturesSection({ imageSide = "right" }: FeaturesSectionProps) {
  return (
    <Container className=" flex flex-col items-center justify-center gap-10">
      <section className="flex flex-col gap-32 md:hidden">
        {featureGroupOne.map((feature, i) => (
          <div
            key={`feature-${i}-${feature.title}`}
            className="flex flex-col gap-10 text-center"
          >
            <div className="flex flex-col gap-5 text-center">
              <div className="flex gap-2">
                <Backpack />
                <Typography variant="h3">{feature.title}</Typography>
              </div>
              <Typography variant="body">{feature.text}</Typography>
            </div>
            <Image
              alt="feature image"
              className="size-full rounded-lg"
              height={0}
              sizes="(max-width: 768px) 100vw, 50vw"
              src={feature.imageSrc}
              width={0}
            />
          </div>
        ))}
      </section>
      <FeatureAccordion features={featureGroupOne} imageSide={imageSide} />
    </Container>
  )
}
