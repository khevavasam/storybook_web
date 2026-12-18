import { Suspense, type ReactNode } from "react"

import { MainNavbar } from "@/components/custom/main-navbar"
import { currentUserProfile } from "@/lib/supabase/server"

async function NavbarWithUser() {
  const user = await currentUserProfile()
  return <MainNavbar user={user} />
}

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full flex-col overflow-x-clip md:has-data-explore-reading:h-dvh md:has-data-explore-reading:overflow-clip">
      <Suspense fallback={<MainNavbar user={null} />}>
        <NavbarWithUser />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 md:has-data-explore-reading:flex md:has-data-explore-reading:min-h-0 md:has-data-explore-reading:max-w-7xl md:has-data-explore-reading:flex-1 md:has-data-explore-reading:flex-col">
        {children}
      </main>
    </div>
  )
}
