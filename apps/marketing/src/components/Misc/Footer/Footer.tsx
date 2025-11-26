import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"
import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react"

import { FooterMenu } from "./FooterMenu"

export function Footer() {
  return (
    <footer className="relative w-full overflow-hidden bg-slate-900 text-white">
      <Container className="relative z-10">
        {/* Main Footer Content */}
        <div className="py-12 md:py-16 lg:py-20">
          <div className="grid grid-cols-1 gap-8 md:gap-12 lg:grid-cols-4 lg:gap-16">
            {/* Navigation Links */}
            <FooterMenu />
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-slate-700 py-6 md:py-8">
          <div className="flex flex-col items-center justify-between space-y-4 md:flex-row md:space-y-0">
            <div className="flex flex-col items-center space-y-3 md:flex-row md:space-x-6 md:space-y-0">
              {/* <Logo size="md" /> */}
              <Typography
                className="text-xs text-slate-400 md:text-sm"
                variant="body"
              >
                © {new Date().getFullYear()} Pak Live Stock. All rights
                reserved.
              </Typography>
            </div>

            {/* Social Links */}
            <div className="flex items-center space-x-3 md:space-x-4">
              <button
                aria-label="Follow us on Facebook"
                className="text-slate-400 transition-colors hover:text-orange-500"
                type="button"
              >
                <Facebook className="size-4 md:size-5" />
              </button>
              <button
                aria-label="Follow us on Twitter"
                className="text-slate-400 transition-colors hover:text-orange-500"
                type="button"
              >
                <Twitter className="size-4 md:size-5" />
              </button>
              <button
                aria-label="Follow us on LinkedIn"
                className="text-slate-400 transition-colors hover:text-orange-500"
                type="button"
              >
                <Linkedin className="size-4 md:size-5" />
              </button>
              <button
                aria-label="Follow us on Instagram"
                className="text-slate-400 transition-colors hover:text-orange-500"
                type="button"
              >
                <Instagram className="size-4 md:size-5" />
              </button>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  )
}
