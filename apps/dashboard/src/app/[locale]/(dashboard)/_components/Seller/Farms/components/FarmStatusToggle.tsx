"use client"

import { FormControl, FormField, FormItem, FormLabel } from "@package/ui/form"
import { Switch } from "@package/ui/switch"

import type { Control } from "react-hook-form"

export type FarmStatusToggleProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>
  /** Optional translated label (e.g. from editFarm namespace) */
  label?: string
  /** Optional translated text when status is ACTIVE */
  activeText?: string
  /** Optional translated text when status is INACTIVE */
  inactiveText?: string
}

export function FarmStatusToggle({
  control,
  label = "Farm Status",
  activeText = "Your farm is active",
  inactiveText = "Your farm is inactive",
}: FarmStatusToggleProps): JSX.Element {
  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-6">
      <FormField
        control={control}
        name="farmStatus"
        render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <FormLabel className="text-base font-semibold text-gray-900">
                {label}
              </FormLabel>
              <div className="text-sm text-gray-600">
                {field.value === "ACTIVE" ? activeText : inactiveText}
              </div>
            </div>
            <FormControl>
              <Switch
                checked={field.value === "ACTIVE"}
                onCheckedChange={(checked) =>
                  field.onChange(checked ? "ACTIVE" : "INACTIVE")
                }
              />
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  )
}
