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

export interface UserProfile {
  id: string
  name: string
  email: string
  avatarUrl: string | null
  initials: string
}

export async function currentUserProfile(): Promise<UserProfile | null> {
  const client = await serverClient()
  const { data, error } = await client.auth.getClaims()
  if (error || !data?.claims?.sub) return null

  const claims = data.claims as {
    sub: string
    email?: string
    user_metadata?: {
      full_name?: string
      name?: string
      avatar_url?: string
      picture?: string
    }
  }

  const email = claims.email ?? ""
  const name =
    claims.user_metadata?.full_name?.trim() ||
    claims.user_metadata?.name?.trim() ||
    email.split("@")[0] ||
    "Reader"
  const avatarUrl =
    claims.user_metadata?.avatar_url ?? claims.user_metadata?.picture ?? null
  const initials = (name[0] || email[0] || "U").toUpperCase()

  return {
    id: claims.sub,
    name,
    email,
    avatarUrl,
    initials,
  }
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
