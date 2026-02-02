/*eslint-disable  import/order, sort-imports, @typescript-eslint/no-unnecessary-condition*/
"use client"

import { Autocomplete } from "@package/ui/autocomplete"
import { Button } from "@package/ui/button"
import { Typography } from "@package/ui/typography"
import Link from "next/link"

import type { PaginatedUsers } from "../../_types"

import { useLocale } from "@/hooks/useLocale"
import { useSearchUsers } from "../../_hooks/useSearchUsers"
import { UsersTable } from "../UsersTable/UsersTable"

type UsersContentProps = {
  initialPaginatedUsersData: PaginatedUsers
}

export function UsersContent({ initialPaginatedUsersData }: UsersContentProps) {
  const { locale } = useLocale()
  const {
    selectedOption,
    setSelectedOption,
    setInputValue,
    debouncedChangeHandler,
    userOptions,
    searchUsersQuery,
  } = useSearchUsers()

  const counts = initialPaginatedUsersData.counts

  return (
    <section className="flex flex-col gap-6">
      <Typography className="tracking-tight" variant="h2">
        User management
      </Typography>
      {counts && (
        <section className="rounded-2xl border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <Typography className="uppercase tracking-wide" variant="muted">
              Users overview
            </Typography>
          </div>
          <div className="grid grid-cols-1 gap-4 text-center sm:grid-cols-4">
            <div className="flex flex-col gap-1">
              <Typography className="uppercase tracking-wide" variant="muted">
                Total users
              </Typography>
              <Typography className="leading-none" variant="h2">
                {counts.totalUsers}
              </Typography>
            </div>
            <div className="flex flex-col gap-1">
              <Typography className="uppercase tracking-wide" variant="muted">
                Sellers
              </Typography>
              <Typography
                className="leading-none text-emerald-500"
                variant="h2"
              >
                {counts.totalSellers}
              </Typography>
            </div>
            <div className="flex flex-col gap-1">
              <Typography className="uppercase tracking-wide" variant="muted">
                Buyers
              </Typography>
              <Typography className="leading-none text-sky-500" variant="h2">
                {counts.totalBuyers}
              </Typography>
            </div>
            <div className="flex flex-col gap-1">
              <Typography className="uppercase tracking-wide" variant="muted">
                Referred users
              </Typography>
              <Typography className="leading-none text-purple-500" variant="h2">
                {counts.totalReferredUsers}
              </Typography>
            </div>
          </div>
        </section>
      )}
      <section className="flex items-center gap-2">
        <Autocomplete
          emptyCommandMessage="No users found."
          inputPlaceholder="Search by email..."
          isLoading={searchUsersQuery.isFetching}
          options={userOptions}
          searchPlaceholder="Search by email..."
          selectedOption={selectedOption}
          setSelectedOption={setSelectedOption}
          onInputChange={async (searchQuery) => {
            setInputValue(searchQuery)
            if (searchQuery.length > 0) {
              await debouncedChangeHandler()
            }
          }}
        />
        <Button asChild>
          <Link href={`/${locale}/admin/users/${selectedOption.value}`}>
            View user
          </Link>
        </Button>
      </section>
      <UsersTable initialPaginatedUsersData={initialPaginatedUsersData} />
    </section>
  )
}
