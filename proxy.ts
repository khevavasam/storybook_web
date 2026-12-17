import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { supabaseConfig } from "@/lib/supabase/config"

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const { url, key } = supabaseConfig()
  const client = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items) {
        for (const { name, value } of items) request.cookies.set(name, value)
        const previous = response
        response = NextResponse.next({ request })
        for (const item of previous.cookies.getAll()) response.cookies.set(item)
        for (const { name, value, options } of items) response.cookies.set(name, value, options)
      },
    },
  })
  const { data, error } = await client.auth.getClaims()
  const signedIn = !error && Boolean(data?.claims?.sub)
  const path = request.nextUrl.pathname
  const target = path === "/" ? (signedIn ? "/entry_screen" : "/login")
    : path === "/login" ? (signedIn ? "/entry_screen" : null)
    : signedIn ? null : "/login"

  if (target && ["GET", "HEAD"].includes(request.method)) {
    const next = NextResponse.redirect(new URL(target, request.url))
    for (const item of response.cookies.getAll()) next.cookies.set(item)
    response = next
  }
  response.headers.set("Cache-Control", "private, no-store, max-age=0")
  response.headers.set("Pragma", "no-cache")
  response.headers.set("Expires", "0")
  return response
}

export const config = {
  matcher: ["/", "/login", "/home/:path*", "/generate/:path*", "/explore/:path*",
    "/library/:path*", "/stories/:path*"],
}
