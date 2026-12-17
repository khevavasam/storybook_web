import { type ReactNode } from "react";
import Link from "next/link";

import { LogoutButton } from "@/components/custom/logout-button";
import { ThemeToggle } from "@/components/custom/theme-toggle";

const navigation = [
  { href: "/home", label: "Home" },
  { href: "/generate", label: "Generate" },
  { href: "/explore", label: "Explore" },
  { href: "/library", label: "Library" },
];

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4">
          <Link href="/home" className="font-semibold">
            Storybook
          </Link>
          <nav aria-label="Main navigation">
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              {navigation.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </>
  );
}