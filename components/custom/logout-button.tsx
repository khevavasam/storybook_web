"use client"

import { useActionState } from "react"
import { logout } from "@/app/auth-actions"
import { Button } from "@/components/ui/button"

export function LogoutButton() {
  const [message, action, pending] = useActionState(logout, "")
  return (
    <form action={action}>
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "Signing out…" : "Sign out"}
      </Button>
      {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
    </form>
  )
}
