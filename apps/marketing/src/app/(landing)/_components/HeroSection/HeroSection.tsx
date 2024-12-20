import { Button } from "@package/ui/button"
import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"
import Image from "next/image"

import placeholderImage from "../../../../../public/images/placeholderImageBig.svg"

export function HeroSection() {
  return (
    <Container
      className="grid w-full  grid-cols-1 grid-rows-2 items-center gap-4 py-10 min-h-dynamic-screen-nav md:grid-cols-2 md:grid-rows-none"
      id="hero-section"
    >
      <section className="flex h-full flex-col justify-center gap-4 md:items-start">
        <Typography
          className="text-center md:text-left md:text-6xl"
          variant="h1"
        >
          Concise Heading <br /> that Describes{" "}
          <span className="text-primary">the benefit</span> of your product
        </Typography>
        <Typography className="text-center md:text-left " variant="body">
          Descriptive content to describe{" "}
          <span className="font-bold">what</span> the product is.
        </Typography>
        <Button className="px-8 py-6">Get Started</Button>
      </section>
      <section className="relative flex h-full items-center justify-center ">
        <Image
          fill
          alt={"placeholder hero image"}
          src={placeholderImage}
          style={{ objectFit: "cover" }}
        />
      </section>
    </Container>
  )
}
