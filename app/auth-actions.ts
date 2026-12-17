"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { serverClient } from "@/lib/supabase/server"

export async function logout(): Promise<string> {
  const client = await serverClient(true)
  try {
    const { error } = await client.auth.signOut({ scope: "local" })
    if (error) return "Sign out failed. Try again."
  } catch {
    return "Sign out failed. Check your connection."
  }
  revalidatePath("/", "layout")
  redirect("/login")
}
