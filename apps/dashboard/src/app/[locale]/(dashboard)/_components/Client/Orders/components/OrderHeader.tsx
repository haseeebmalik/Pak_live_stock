/* eslint-disable import/order, sort-imports, react/jsx-sort-props */
"use client"

import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import { ArrowLeft } from "lucide-react"

import { FreeOrdersBadge } from "./FreeOrdersBadge"

type OrderHeaderProps = {
  onBack: () => void
}

export function OrderHeader({ onBack }: OrderHeaderProps) {
  const { t } = useTranslation("orderCreate")

  return (
    <div className="relative overflow-hidden rounded-2xl bg-orange-600 p-4 text-white shadow-2xl sm:p-6 lg:p-8">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative mb-4 flex items-center justify-between sm:mb-6">
        <Button
          className="border-white/20 bg-white/10 text-sm text-white backdrop-blur-sm hover:bg-white/20 hover:text-white sm:text-base"
          variant="outline"
          onClick={onBack}
        >
          <ArrowLeft className="mr-2 size-4" />
          <span className="hidden sm:inline">{t("header.back")}</span>
          <span className="sm:hidden">{t("header.back")}</span>
        </Button>
        <div className="flex sm:shrink-0">
          <FreeOrdersBadge />
        </div>
      </div>

      <div className="relative space-y-3 sm:space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm sm:size-12">
              <svg
                className="size-5 text-white sm:size-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                {t("header.title")}
              </h1>
              <p className="text-lg font-medium text-orange-100 sm:text-xl">
                {t("header.subtitle")}
              </p>
            </div>
          </div>
        </div>

        <p className="max-w-2xl text-base text-orange-100/90 sm:text-lg">
          {t("header.description")}
        </p>
      </div>
    </div>
  )
}
