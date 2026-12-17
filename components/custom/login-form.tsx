"use client"

import { useEffect, useState, type ComponentProps, type FormEvent } from "react"
import { useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup } from "@/components/ui/field"
import { browserClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

function StorybookMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 96" fill="none" className="h-24 w-[120px] text-primary">
      <g stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" strokeWidth="2.6">
        <path fill="currentColor" d="M60 86C46 77 30 78 15 79Q10 79 10 74V35Q10 31 15 31L60 42L105 31Q110 31 110 35V74Q110 79 105 79C90 78 74 77 60 86Z" />
        <path fill="#ded1f6" d="M60 81Q42 69 17 73V27Q43 24 60 40Q77 24 103 27V73Q78 69 60 81Z" />
        <path fill="#fffdf7" d="M60 80Q46 66 24 65V20Q46 20 60 40Q74 20 96 20V65Q74 66 60 80Z" />
        <path fill="#f3eaff" stroke="none" d="M61.4 75.5Q74 63 94.6 63.5V21.5Q83 24 77 33Q66 48 61.4 75.5Z" />
        <path d="M60 40V79" />
        <path fill="#ffbc82" strokeWidth="1.8" d="M78 26Q82 23 87 22V47L82.5 43L78 49Z" />
        <path d="M33 35Q43 37 50 45M33 44Q43 46 50 54M33 53Q42 55 47 60" opacity=".38" strokeWidth="2" />
      </g>
      <path fill="#f4b65d" d="M60 1C62 12 64 14 74 16C64 18 62 20 60 31C58 20 56 18 46 16C56 14 58 12 60 1Z" />
      <path fill="currentColor" d="M38 5Q39 12 45 13Q39 14 38 21Q37 14 31 13Q37 12 38 5ZM104 5Q105 12 112 13Q105 14 104 21Q103 14 96 13Q103 12 104 5Z" />
      <circle cx="80" cy="8" r="2.4" fill="#efab75" />
    </svg>
  )
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.909c1.702-1.567 2.683-3.875 2.683-6.614Z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.957-2.181l-2.909-2.258c-.806.54-1.837.859-3.048.859-2.344 0-4.328-1.583-5.036-3.71H.957v2.332A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A9 9 0 0 0 0 9c0 1.452.348 2.827.957 4.042Z" />
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.346l2.582-2.582C13.463.892 11.426 0 9 0A9 9 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" />
    </svg>
  )
}

export function LoginForm({ className, ...props }: ComponentProps<"div">) {
  const searchParams = useSearchParams()
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const showError = !pending && (failed || searchParams.get("error") === "oauth")

  useEffect(() => {
    // Back from Google's account picker may restore a disabled button.
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) setPending(false)
    }
    window.addEventListener("pageshow", onPageShow)
    return () => window.removeEventListener("pageshow", onPageShow)
  }, [])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setFailed(false)

    try {
      const { error } = await browserClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + "/auth/callback" },
      })
      if (error) throw error
    } catch {
      setFailed(true)
      setPending(false)
    }
  }

  return (
    <div className={cn("mx-auto w-full max-w-[320px]", className)} {...props}>
      <form onSubmit={signIn} aria-busy={pending}>
        <FieldGroup className="gap-9">
          <div className="flex flex-col items-center gap-5 text-center">
            <StorybookMark />
            <h1 className="flex flex-col gap-1">
              <span className="text-lg font-medium tracking-tight text-muted-foreground">
                Welcome to
              </span>
              <span className="text-[clamp(2.5rem,12vw,3.5rem)] font-bold leading-none tracking-[-0.055em] text-primary">
                Storybook
              </span>
            </h1>
          </div>

          <Field className="gap-3">
            <Button
              type="submit"
              variant="outline"
              size="lg"
              disabled={pending}
              className="h-14 w-full gap-3 rounded-full border-primary/20 bg-white px-4 text-base font-semibold text-foreground shadow-[0_3px_0_rgba(94,66,138,0.09),0_8px_24px_rgba(70,44,106,0.06)] transition-[transform,box-shadow,border-color] hover:border-primary/45 hover:bg-white hover:text-foreground focus-visible:ring-primary/30 disabled:opacity-80 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 dark:bg-card dark:hover:bg-card"
            >
              {pending ? (
                <span aria-hidden="true" className="size-5 rounded-full border-2 border-primary/25 border-t-primary motion-safe:animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              {pending ? "Opening Google…" : "Continue with Google"}
            </Button>
            {showError && (
              <p role="alert" className="text-center text-sm text-destructive">
                Google sign-in didn’t finish. Please try again.
              </p>
            )}
          </Field>
        </FieldGroup>
      </form>
    </div>
  )
}
