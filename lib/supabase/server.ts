import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { supabaseConfig } from "./config"

export async function serverClient(writable = false) {
  const jar = await cookies()
  const { url, key } = supabaseConfig()
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(items) {
        // Proxy handles refresh for read-only Server Components.
        if (writable) {
          for (const { name, value, options } of items) jar.set(name, value, options)
        }
      },
    },
  })
}

export async function currentUserId() {
  const client = await serverClient()
  const { data, error } = await client.auth.getClaims()
  return error ? null : data?.claims?.sub ?? null
}

export async function requireUser() {
  const id = await currentUserId()
  if (!id) redirect("/login")
  return id
}
