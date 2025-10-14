import { Accordion } from "@package/ui/accordion"
import { Logo } from "@package/ui/logo"
import { Separator } from "@package/ui/separator"
import { Typography } from "@package/ui/typography"
import {
  AlertTriangle,
  BarChart3Icon,
  Home,
  PackageIcon,
  Receipt,
  Shield,
  User,
} from "lucide-react"
import Link from "next/link"

import { Authorization } from "@/components/Misc"

import { DashboardLink } from "./DashboardLink"

type LinksProps = {
  onLinkClick?: () => void
}

export function DashboardLinks({ onLinkClick }: LinksProps) {
  return (
    <nav className="flex h-full flex-col content-between gap-2 text-base font-medium lg:items-start lg:px-4 lg:font-medium">
      <Link
        className="mb-4 flex items-center gap-2 text-lg font-semibold lg:hidden"
        href="/"
        onClick={onLinkClick}
      >
        <Logo
        //  color="currentColor"
        />
      </Link>
      <Accordion
        collapsible
        className="flex size-full flex-col gap-8"
        type="single"
      >
        <section className="flex flex-col gap-2">
          <Typography className="text-muted-foreground">Main</Typography>
          <Separator />
          <DashboardLink
            icon={<Home className="size-5" />}
            links={[{ href: "/", text: "Dashboard" }]}
            onClick={onLinkClick}
          />
          <DashboardLink
            icon={<PackageIcon className="size-5" />}
            iconTitle="Orders"
            itemNumber={2}
            links={[
              { href: "/client/orders/all", text: "All Orders" },
              { href: "/client/orders/new", text: "Create Order" },
            ]}
            onClick={onLinkClick}
          />
          <DashboardLink
            icon={<AlertTriangle className="size-5" />}
            links={[{ href: "/client/reports", text: "Reports" }]}
            onClick={onLinkClick}
          />
          <DashboardLink
            icon={<BarChart3Icon className="size-5" />}
            links={[{ href: "/", text: "Analytics" }]}
            onClick={onLinkClick}
          />
        </section>

        <section className="flex flex-col gap-2">
          <Typography className="text-muted-foreground">Account</Typography>
          <Separator />
          <Authorization allowedRoles={["ADMIN"]}>
            <DashboardLink
              icon={<Shield className="size-5" />}
              iconTitle="Admin"
              itemNumber={1}
              links={[
                { href: "/admin", text: "Overview" },
                { href: "/admin/users", text: "Users" },
              ]}
              onClick={onLinkClick}
            />
          </Authorization>
          <DashboardLink
            icon={<User className="size-5" />}
            links={[{ href: "/profile", text: "Profile" }]}
            onClick={onLinkClick}
          />
          <DashboardLink
            icon={<Receipt className="size-5" />}
            links={[{ href: "/billing", text: "Billing" }]}
            onClick={onLinkClick}
          />
        </section>
      </Accordion>
    </nav>
  )
}
