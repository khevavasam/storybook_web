"use client"

import type { ReactNode } from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"

export const themeLabels = {
  lavender: "Lavender",
  forest: "Forest",
  blossom: "Blossom",
  honey: "Honey",
  dark: "Dark",
  "dark-forest": "Dark Forest",
  "dark-magic": "Dark Magic",
}

export const defaultTheme = "lavender"
const themes = Object.keys(themeLabels)

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      defaultTheme={defaultTheme}
      themes={themes}
      enableSystem={false}
      enableColorScheme={false}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  )
}
