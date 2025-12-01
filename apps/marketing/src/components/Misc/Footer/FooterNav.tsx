"use client"

import { Typography } from "@package/ui/typography"
import Link from "next/link"

type FooterNavProps = {
  title: string
  links: { href: string; title: string; onClick?: () => void }[]
}

export function FooterNav({ title, links }: FooterNavProps) {
  return (
    <div className="space-y-4">
      <Typography className="text-lg font-bold text-white" variant="h3">
        {title}
      </Typography>
      <div className="space-y-2 md:space-y-3">
        {links.map((link) => {
          if (link.onClick) {
            return (
              <button
                key={link.title}
                className="block text-left text-xs leading-relaxed text-slate-300 transition-colors duration-200 hover:text-orange-500 md:text-sm"
                type="button"
                onClick={link.onClick}
              >
                {link.title}
              </button>
            )
          }
          return (
            <Link
              key={link.title}
              className="block text-xs leading-relaxed text-slate-300 transition-colors duration-200 hover:text-orange-500 md:text-sm"
              href={link.href}
            >
              {link.title}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
