import type { Metadata } from "next";

import { ThemeProvider } from "@/components/custom/theme-provider";

import "@fontsource-variable/figtree";
import "./globals.css";

export const metadata: Metadata = {
  title: "Storybook",
  description: "Create, discover, and read children's stories.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
