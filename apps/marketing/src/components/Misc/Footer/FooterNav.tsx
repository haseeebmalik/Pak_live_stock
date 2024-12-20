import { Typography } from "@package/ui/typography"
import Link from "next/link"

type FooterNavProps = {
  title: string
  links: { href: string; title: string }[]
}

export function FooterNav({ title, links }: FooterNavProps) {
  return (
    <div className="flex flex-col gap-4 md:gap-3">
      <Typography
        className="text-foreground-grey text-base md:text-lg"
        variant="h2"
      >
        {title}
      </Typography>
      <div className="flex flex-col gap-3 md:gap-2">
        {links.map((link) => (
          <Link key={link.title} href={link.href}>
            <Typography variant="body">{link.title}</Typography>
          </Link>
        ))}
      </div>
    </div>
  )
}
