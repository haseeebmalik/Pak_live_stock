"use client"

import { Carousel, CarouselContent, CarouselItem } from "@package/ui/carousel"
import { cn } from "@package/utils"
import AutoScroll from "embla-carousel-auto-scroll"
import Image from "next/image"

type CarouselAutoScrollProps = {
  className: string
}

export function CarouselAutoScroll({ className }: CarouselAutoScrollProps) {
  return (
    <section
      className={cn(
        "flex w-full flex-wrap justify-center gap-10 md:gap-20",
        className
      )}
    >
      <Carousel
        className="w-full "
        opts={{ loop: true, watchDrag: false }}
        plugins={[AutoScroll({ playOnInit: true })]}
      >
        <CarouselContent className=" w-full">
          {Array.from({ length: 6 }).map((_, index) => (
            <CarouselItem
              key={index}
              className="w-full basis-1/2 sm:basis-1/3 lg:basis-1/4 xl:basis-1/5"
            >
              <Image
                alt={"Client Logo"}
                height={100}
                src={"./images/clientLogos/next.svg"}
                width={100}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  )
}
