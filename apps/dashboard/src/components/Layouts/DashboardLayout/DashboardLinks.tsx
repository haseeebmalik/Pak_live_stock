import { Accordion } from "@package/ui/accordion"
import { Logo } from "@package/ui/logo"
import { Separator } from "@package/ui/separator"
import { Typography } from "@package/ui/typography"
import { Home, PackageIcon, Shield, User, Warehouse } from "lucide-react"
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
        <Logo size="lg" />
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
          <Authorization allowedRoles={["CLIENT"]}>
            <DashboardLink
              icon={<PackageIcon className="size-5" />}
              iconTitle="Orders"
              itemNumber={1}
              links={[{ href: "/client/orders/all", text: "My Orders" }]}
              onClick={onLinkClick}
            />
          </Authorization>
          <Authorization allowedRoles={["SELLER"]}>
            <DashboardLink
              icon={<PackageIcon className="size-5" />}
              iconTitle="Orders"
              itemNumber={2}
              links={[{ href: "/seller/orders/all", text: "My Orders" }]}
              onClick={onLinkClick}
            />
          </Authorization>
          <Authorization allowedRoles={["SELLER"]}>
            <DashboardLink
              icon={<Warehouse className="size-5" />}
              iconTitle="Farms"
              itemNumber={3}
              links={[
                { href: "/seller/farms/all", text: "My Farms" },
                { href: "/seller/farms/new", text: "Create Farm" },
              ]}
              onClick={onLinkClick}
            />
          </Authorization>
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
                { href: "/admin/orders", text: "Orders" },
                { href: "/admin/payment-cycles", text: "Payment Cycles" },
                { href: "/admin/referral-payments", text: "Referral Payments" },
                { href: "/admin/referral-earnings", text: "Referral Earnings" },
                { href: "/admin/support", text: "Customer Support" },
                { href: "/admin/order-reports", text: "Order Reports" },
              ]}
              onClick={onLinkClick}
            />
          </Authorization>
          <DashboardLink
            icon={<User className="size-5" />}
            links={[{ href: "/profile", text: "Profile" }]}
            onClick={onLinkClick}
          />
          {/* <DashboardLink
            icon={<Receipt className="size-5" />}
            links={[{ href: "/billing", text: "Billing" }]}
            onClick={onLinkClick}
          /> */}
        </section>
      </Accordion>
    </nav>
  )
}
