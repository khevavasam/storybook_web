import { redirect } from "next/navigation"
import { serverClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code")
  if (code) {
    const client = await serverClient(true)
    const { error } = await client.auth.exchangeCodeForSession(code)
    if (!error) redirect("/entry_screen")
  }

  redirect("/login?error=oauth")
}
