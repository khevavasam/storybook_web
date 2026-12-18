"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTransition } from "react"
import { Compass, Library, LogOut, Menu, Sparkles } from "lucide-react"

import { logout } from "@/app/auth-actions"
import { ThemeToggle } from "@/components/custom/theme-toggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"
import type { UserProfile } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

interface MainNavbarProps {
  user: UserProfile | null
}

export function MainNavbar({ user }: MainNavbarProps) {
  const pathname = usePathname()
  const [isSigningOut, startSignOut] = useTransition()

  function handleSignOut() {
    startSignOut(async () => {
      await logout()
    })
  }

  return (
    <header className="shrink-0 border-b bg-card/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6">
        <Link
          href="/entry_screen"
          className="shrink-0 text-xl font-bold tracking-tight text-foreground"
        >
          storybook.
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <NavigationMenu aria-label="Main navigation" className="hidden sm:flex">
            <NavigationMenuList className="gap-1 sm:gap-2">
              <NavigationMenuItem>
                <NavigationMenuLink
                  active={pathname === "/explore"}
                  render={<Link href="/explore" />}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground",
                    pathname === "/explore" && "bg-muted text-foreground"
                  )}
                >
                  Explore
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink
                  active={pathname === "/library"}
                  render={<Link href="/library" />}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground",
                    pathname === "/library" && "bg-muted text-foreground"
                  )}
                >
                  Library
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink
                  active={pathname === "/generate"}
                  render={<Link href="/generate" />}
                  className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus:bg-primary/90"
                >
                  <Sparkles className="size-4" aria-hidden="true" />
                  <span>Create story</span>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          <div className="sm:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Open navigation menu"
                  />
                }
              >
                <Menu className="size-4" aria-hidden="true" />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem render={<Link href="/explore" />}>
                  <Compass className="size-4" aria-hidden="true" />
                  <span>Explore</span>
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/library" />}>
                  <Library className="size-4" aria-hidden="true" />
                  <span>Library</span>
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/generate" />}>
                  <Sparkles className="size-4" aria-hidden="true" />
                  <span>Create story</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <ThemeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Account menu"
                  className="rounded-full"
                />
              }
            >
              <Avatar>
                {user?.avatarUrl && (
                  <AvatarImage src={user.avatarUrl} alt={user.name} />
                )}
                <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">
                  {user?.initials ?? "U"}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="space-y-0.5">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {user?.name ?? "Reader"}
                  </p>
                  {user?.email && (
                    <p className="truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </p>
                  )}
                </DropdownMenuLabel>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem render={<Link href="/entry_screen" />}>
                <Compass className="size-4" aria-hidden="true" />
                <span>Entry screen</span>
              </DropdownMenuItem>

              <DropdownMenuItem render={<Link href="/library" />}>
                <Library className="size-4" aria-hidden="true" />
                <span>My library</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                variant="destructive"
                disabled={isSigningOut}
                onClick={handleSignOut}
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
