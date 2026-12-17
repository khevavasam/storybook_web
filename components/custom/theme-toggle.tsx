"use client"

import { Palette } from "lucide-react"
import { useTheme } from "next-themes"

import { defaultTheme, themeLabels } from "@/components/custom/theme-provider"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function ThemeToggle() {
  const { theme, themes, setTheme } = useTheme()
  const selectedTheme = theme && themes.includes(theme) ? theme : defaultTheme

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" size="icon" aria-label="Choose theme" />}
      >
        <Palette aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={selectedTheme} onValueChange={setTheme}>
          {Object.entries(themeLabels).map(([value, label]) => (
            <DropdownMenuRadioItem key={value} value={value} closeOnClick>
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
