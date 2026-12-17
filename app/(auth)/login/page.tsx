import { Suspense } from "react"
import { redirect } from "next/navigation"
import { LoginForm } from "@/components/custom/login-form"
import { currentUserId } from "@/lib/supabase/server"

export const metadata = { title: "Sign in | Storybook" }

export default function LoginPage() {
  return (
    <main className="login-theme flex min-h-svh flex-col items-center justify-center gap-6 bg-(--login-canvas) p-6 text-foreground md:p-10">
      <div className="w-full max-w-sm">
        <Suspense fallback={null}>
          <GuestLogin />
        </Suspense>
      </div>
    </main>
  )
}

async function GuestLogin() {
  if (await currentUserId()) redirect("/entry_screen")
  return <LoginForm />
}
