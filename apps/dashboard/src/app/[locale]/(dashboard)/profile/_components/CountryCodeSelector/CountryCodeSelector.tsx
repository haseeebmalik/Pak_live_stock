/*eslint-disable import/order*/
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@package/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@package/ui/popover"
import { cn } from "@package/utils"
import { Check, ChevronDown } from "lucide-react"

import { countryCodes } from "@/lib/countryCodes"

interface CountryCodeSelectorProps {
  value: string
  onValueChange: (value: string) => void
  disabled?: boolean
}

export function CountryCodeSelector({
  value,
  onValueChange,
  disabled = false,
}: CountryCodeSelectorProps) {
  const { t } = useTranslation("profile")
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const selectedCountry = countryCodes.find(
    (country) => country.phoneCode === value
  )

  const filteredCountries = countryCodes.filter(
    (country) =>
      country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      country.phoneCode.includes(searchQuery) ||
      country.code.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          aria-expanded={open}
          className="w-full min-w-[120px] justify-between sm:w-[180px]"
          disabled={disabled}
          role="combobox"
          variant="outline"
        >
          {selectedCountry ? (
            <div className="flex items-center gap-2">
              <span className="text-lg">{selectedCountry.flag}</span>
              <span className="font-medium">{selectedCountry.phoneCode}</span>
            </div>
          ) : (
            t("countryCodeSelector.selectCountry")
          )}
          <ChevronDown className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="z-[100] w-[280px] p-0 sm:w-[320px]"
      >
        <Command>
          <CommandInput
            placeholder={t("countryCodeSelector.searchPlaceholder")}
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          <CommandList>
            <CommandEmpty>
              {t("countryCodeSelector.noCountryFound")}
            </CommandEmpty>
            <CommandGroup>
              {filteredCountries.map((country) => (
                <CommandItem
                  key={country.code}
                  disabled={country.disabled}
                  value={`${country.name} ${country.phoneCode}`}
                  className={cn(
                    "flex items-center justify-between",
                    country.disabled && "opacity-50 cursor-not-allowed"
                  )}
                  onSelect={() => {
                    if (!country.disabled) {
                      onValueChange(country.phoneCode)
                      setOpen(false)
                    }
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{country.flag}</span>
                    <div className="flex flex-col">
                      <span className="font-medium">{country.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {country.phoneCode}
                      </span>
                    </div>
                  </div>
                  {country.disabled && (
                    <span className="text-xs text-muted-foreground">
                      {t("countryCodeSelector.disabled")}
                    </span>
                  )}
                  {!country.disabled && value === country.phoneCode && (
                    <Check className="size-4" />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
