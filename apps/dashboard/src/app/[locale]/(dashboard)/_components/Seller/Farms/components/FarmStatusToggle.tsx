"use client"

import { FormControl, FormField, FormItem, FormLabel } from "@package/ui/form"
import { Switch } from "@package/ui/switch"

import type { Control } from "react-hook-form"

type FarmStatusToggleProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>
}

export function FarmStatusToggle({
  control,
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
                Farm Status
              </FormLabel>
              <div className="text-sm text-gray-600">
                {field.value === "ACTIVE"
                  ? "Your farm is active"
                  : "Your farm is inactive"}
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
