import { Typography } from "@package/ui/typography"
import Link from "next/link"

type FooterNavProps = {
  title: string
  links: { href: string; title: string }[]
}

export function FooterNav({ title, links }: FooterNavProps) {
  return (
    <div className="space-y-4">
      <Typography
        className="text-base font-semibold text-white md:text-lg"
        variant="h3"
      >
        {title}
      </Typography>
      <div className="space-y-2 md:space-y-3">
        {links.map((link) => (
          <Link
            key={link.title}
            className="block text-xs leading-relaxed text-slate-300 transition-colors duration-200 hover:text-orange-500 md:text-sm"
            href={link.href}
          >
            {link.title}
          </Link>
        ))}
      </div>
    </div>
  )
}
