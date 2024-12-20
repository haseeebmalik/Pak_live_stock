"use client"

import { useState } from "react"

import { Container } from "@package/ui/container"
import { PricingPlans } from "@package/ui/pricing-plans"
import { Typography } from "@package/ui/typography"

export function PricingSection() {
  const [isYearlyChecked, setIsYearlyChecked] = useState(true)

  return (
    <Container id="pricing-section">
      <section className="flex flex-col">
        <header className="flex flex-col items-center gap-4">
          <Typography className="text-center md:text-4xl" variant="h1">
            Title about the benefit of your pricing
          </Typography>
          <Typography
            className="text-center text-muted-foreground"
            variant="body"
          >
            Text to encourage users to find the correct plan.
            <br />
            You can for example promote a free tier here.
          </Typography>
        </header>
        <PricingPlans
          checked={isYearlyChecked}
          onCheckedChange={setIsYearlyChecked}
        />
      </section>
    </Container>
  )
}
