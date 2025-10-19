import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"
import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react"

import { FooterMenu } from "./FooterMenu"

export function Footer() {
  return (
    <footer className="relative w-full overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Background Pattern */}
      <div
        className={`bg-[url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")] absolute inset-0 opacity-20`}
      />

      <Container className="relative z-10">
        {/* Main Footer Content */}
        <div className="py-12 md:py-16 lg:py-20">
          <div className="grid grid-cols-1 gap-8 md:gap-12 lg:grid-cols-5 lg:gap-16">
            {/* Company Info */}
            <div className="space-y-4 md:space-y-6 lg:col-span-1">
              {/* <Logo  /> */}
            </div>

            {/* Navigation Links */}
            <FooterMenu />
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-slate-700 py-6 md:py-8">
          <div className="flex flex-col items-center justify-between space-y-2 md:flex-row md:space-y-0">
            <div className="flex items-center space-x-6">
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
