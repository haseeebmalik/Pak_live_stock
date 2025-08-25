"use client"

import { Button } from "@package/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@package/ui/dropdown-menu"
import { Logo } from "@package/ui/logo"
import { ThemeToggle } from "@package/ui/theme-toggle"
import {
  ANIMAL_CATEGORIES,
  CATEGORY_TO_SUBCATEGORIES,
  cn,
  featureFlags,
} from "@package/utils"
import {
  BarChart3Icon,
  BookOpenIcon,
  ChevronDownIcon,
  LogInIcon,
  NewspaperIcon,
  ShoppingCartIcon,
  SparklesIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react"
import Link from "next/link"

import type { AnimalCategory, AnimalSubcategory } from "@package/utils"

import { LanguageSwitcher } from "@/components/LanguageSwitcher"
import { useAuth } from "@/hooks/useAuth"
import { useLocale } from "@/hooks/useLocale"

import { DashboardMobileSidebar } from "./DashboardMobileSidebar"
import { UserMenu } from "./UserMenu"

function MenuLinkItem({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <DropdownMenuItem>
      <Link className="flex items-center" href={href}>
        {children}
      </Link>
    </DropdownMenuItem>
  )
}

function MoreMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-1 transition-colors hover:text-primary">
        More <ChevronDownIcon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <MenuLinkItem href="#">
          <ShoppingCartIcon className="mr-2 size-4" /> Sell Animal
        </MenuLinkItem>
        <MenuLinkItem href="#">
          <SparklesIcon className="mr-2 size-4" /> Animal Prices
        </MenuLinkItem>
        <MenuLinkItem href="#">
          <UsersIcon className="mr-2 size-4" /> Community
        </MenuLinkItem>
        <MenuLinkItem href="#">
          <BarChart3Icon className="mr-2 size-4" /> Research
        </MenuLinkItem>
        <MenuLinkItem href="#">
          <BookOpenIcon className="mr-2 size-4" /> Blog
        </MenuLinkItem>
        <MenuLinkItem href="#">
          <NewspaperIcon className="mr-2 size-4" /> News
        </MenuLinkItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function PostAdButton() {
  return (
    <Button className={cn("w-fit lg:block bg-red-600 hover:bg-red-700")}>
      <Link href="#">Post an Ad</Link>
    </Button>
  )
}

export function DashboardHeader() {
  const { user } = useAuth()
  const { locale } = useLocale()

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container flex h-16 items-center justify-between py-2">
        <Link href="/">
          <Logo className="w-[100px]" color="currentColor" />
        </Link>

        <nav className="hidden flex-col gap-6 text-lg font-medium lg:flex lg:flex-row lg:items-center lg:gap-6 lg:text-sm">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1 transition-colors hover:text-primary">
              Categories <ChevronDownIcon className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {ANIMAL_CATEGORIES.map((category: AnimalCategory) => (
                <DropdownMenuSub key={category}>
                  <DropdownMenuSubTrigger>
                    {category.toLowerCase()}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {CATEGORY_TO_SUBCATEGORIES[category].map(
                      (subcategory: AnimalSubcategory) => (
                        <DropdownMenuItem key={subcategory}>
                          <Link
                            href={`/category/${category.toLowerCase()}/subcategory/${subcategory.toLowerCase().replace(/_/g, "-")}`}
                          >
                            {subcategory.toLowerCase().replace(/_/g, " ")}
                          </Link>
                        </DropdownMenuItem>
                      )
                    )}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Link className="transition-colors hover:text-primary" href="#">
            Streaks
          </Link>
          <MoreMenu />
        </nav>

        <DashboardMobileSidebar />
        <aside className="flex items-center gap-4">
          <PostAdButton />
          <LanguageSwitcher />
          {featureFlags.themeToggle && <ThemeToggle />}
          {user ? (
            <UserMenu />
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild size="sm" variant="ghost">
                <Link
                  className="flex items-center gap-1"
                  href={`/${locale}/signin`}
                >
                  <LogInIcon className="size-4" />
                  Sign In
                </Link>
              </Button>
              <Button asChild size="sm" variant="default">
                <Link
                  className="flex items-center gap-1"
                  href={`/${locale}/signup`}
                >
                  <UserPlusIcon className="size-4" />
                  Sign Up
                </Link>
              </Button>
            </div>
          )}
        </aside>
      </div>
    </header>
  )
}
