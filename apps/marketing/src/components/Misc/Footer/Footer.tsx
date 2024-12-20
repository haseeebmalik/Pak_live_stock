import { Container } from "@package/ui/container"
import { Logo } from "@package/ui/logo"
import { Typography } from "@package/ui/typography"

import { FooterMenu } from "./FooterMenu"

export function Footer() {
  return (
    <footer className=" flex min-h-[200px] w-full border-t ">
      <Container className="flex flex-col gap-8 md:gap-20">
        <section className="flex w-full flex-col items-start justify-between gap-8 md:flex-row md:gap-20">
          <Logo color="currentColor" />
          <FooterMenu />
        </section>
        <Typography className="text-muted-foreground" variant="body">
          @ {new Date().getFullYear()} Acme, All rights reserved
        </Typography>
      </Container>
    </footer>
  )
}
