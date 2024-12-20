"use client"

import { useState } from "react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@package/ui/accordion"
import { Typography } from "@package/ui/typography"
import { cn } from "@package/utils"
import Image from "next/image"

import type { Features } from "../../_config/features"

type FeatureAccordionProps = {
  features: Features
  imageSide: "left" | "right"
}

export function FeatureAccordion({
  features,
  imageSide,
}: FeatureAccordionProps) {
  const [activeAccordionItem, setActiveAccordionItem] = useState(0)
  return (
    <section className=" hidden w-full grid-cols-2 gap-10 md:grid">
      <div>
        <Accordion
          className="grid w-full flex-col gap-5 "
          defaultValue="item-0"
          type="single"
        >
          {features.map((feature, i) => (
            <AccordionItem
              key={`item-${i}`}
              value={`item-${i}`}
              onClick={() => setActiveAccordionItem(i)}
            >
              <AccordionTrigger>
                <Typography variant={"h3"}>{feature.title}</Typography>
              </AccordionTrigger>
              <AccordionContent>
                <Typography variant={"body"}>{feature.text}</Typography>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
      <div
        className={cn("flex items-start justify-center relative", {
          "order-first": imageSide === "left",
          "order-last": imageSide === "right",
        })}
      >
        <Image
          fill
          alt={"Feature image"}
          className="w-full rounded-lg"
          objectFit="cover"
          src={features[activeAccordionItem].imageSrc}
        />
      </div>
    </section>
  )
}
