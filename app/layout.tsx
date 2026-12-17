import type { Metadata } from "next";
import { Figtree } from "next/font/google";

import { ThemeProvider } from "@/components/custom/theme-provider";

import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Storybook",
  description: "Create, discover, and read children's stories.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`antialiased ${figtree.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
