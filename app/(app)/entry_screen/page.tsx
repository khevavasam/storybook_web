import Link from "next/link"
import { LogoutButton } from "@/components/custom/logout-button"
import { ThemeToggle } from "@/components/custom/theme-toggle"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function EntryScreenPage() {
  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden bg-background px-6 py-16 text-foreground">
      {/* Top-right controls without a full navbar */}
      <div className="absolute top-4 right-6 flex items-center gap-2">
        <ThemeToggle />
        <LogoutButton />
      </div>

      <h1 className="mb-12 text-center text-4xl font-bold leading-none tracking-tight sm:text-6xl lg:whitespace-nowrap lg:text-[6.75rem] xl:text-[7.25rem]">
        Choose your adventure
      </h1>

      <div className="grid w-full max-w-5xl grid-cols-1 gap-7 md:grid-cols-2">
        {/* Card 1: Create your story */}
        <Link
          href="/generate"
          className="group block w-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <Card className="flex min-h-[430px] w-full flex-col justify-between overflow-hidden transition-all duration-300 group-hover:-translate-y-1 group-hover:border-indigo-500/50 group-hover:shadow-xl dark:group-hover:border-indigo-400/50 dark:group-hover:shadow-indigo-950/40 sm:min-h-[472px]">
            <div className="relative flex flex-1 items-center justify-center p-9">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.12),transparent_65%)] opacity-70 transition-opacity duration-300 group-hover:opacity-100" />
              <svg
                viewBox="0 0 200 160"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="relative h-48 w-48 text-indigo-600 transition-transform duration-300 group-hover:scale-105 dark:text-indigo-300 sm:h-52 sm:w-52"
                aria-hidden="true"
              >
                <rect
                  x="36"
                  y="32"
                  width="92"
                  height="104"
                  rx="10"
                  className="fill-muted/80 stroke-border"
                  strokeWidth="2.5"
                />
                <line x1="54" y1="60" x2="108" y2="60" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.55" />
                <line x1="54" y1="78" x2="100" y2="78" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.35" />
                <line x1="54" y1="96" x2="90" y2="96" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.25" />
                <path
                  d="M158 28C136 32 114 54 102 82L96 104L118 98C146 86 164 60 158 28Z"
                  className="fill-indigo-500/15 stroke-indigo-600 dark:fill-indigo-500/20 dark:stroke-indigo-300"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M96 104L134 66"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M158 106L161 114L169 117L161 120L158 128L155 120L147 117L155 114L158 106Z"
                  fill="currentColor"
                />
                <circle cx="48" cy="20" r="3" fill="currentColor" fillOpacity="0.7" />
                <circle cx="170" cy="76" r="2.5" fill="currentColor" fillOpacity="0.5" />
              </svg>
            </div>

            <CardHeader className="pb-9 text-center">
              <CardTitle className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Create your story
              </CardTitle>
              <CardDescription className="mx-auto max-w-sm text-base sm:text-lg">
                Bring your own ideas to life with a custom bilingual tale.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        {/* Card 2: Explore stories */}
        <Link
          href="/explore"
          className="group block w-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <Card className="flex min-h-[430px] w-full flex-col justify-between overflow-hidden transition-all duration-300 group-hover:-translate-y-1 group-hover:border-emerald-500/50 group-hover:shadow-xl dark:group-hover:border-emerald-400/50 dark:group-hover:shadow-emerald-950/40 sm:min-h-[472px]">
            <div className="relative flex flex-1 items-center justify-center p-9">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.12),transparent_65%)] opacity-70 transition-opacity duration-300 group-hover:opacity-100" />
              <svg
                viewBox="0 0 200 160"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="relative h-48 w-48 text-emerald-600 transition-transform duration-300 group-hover:scale-105 dark:text-emerald-300 sm:h-52 sm:w-52"
                aria-hidden="true"
              >
                <path
                  d="M28 118C52 108 78 108 100 120C122 108 148 108 172 118V132C148 122 122 122 100 134C78 122 52 122 28 132V118Z"
                  className="fill-muted/80 stroke-border"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <circle
                  cx="100"
                  cy="68"
                  r="40"
                  className="fill-muted/80 stroke-border"
                  strokeWidth="2.5"
                />
                <circle
                  cx="100"
                  cy="68"
                  r="31"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  strokeOpacity="0.45"
                />
                <polygon
                  points="100,40 109,68 100,96 91,68"
                  className="fill-emerald-500/15 stroke-emerald-600 dark:fill-emerald-500/20 dark:stroke-emerald-300"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <polygon
                  points="100,40 109,68 91,68"
                  fill="currentColor"
                  fillOpacity="0.45"
                />
                <circle cx="100" cy="68" r="4" fill="currentColor" />
                <path
                  d="M44 42L46.5 48L52.5 50.5L46.5 53L44 59L41.5 53L35.5 50.5L41.5 48L44 42Z"
                  fill="currentColor"
                  fillOpacity="0.8"
                />
                <circle cx="158" cy="46" r="3" fill="currentColor" fillOpacity="0.6" />
                <circle cx="152" cy="86" r="2" fill="currentColor" fillOpacity="0.4" />
              </svg>
            </div>

            <CardHeader className="pb-9 text-center">
              <CardTitle className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Explore stories
              </CardTitle>
              <CardDescription className="mx-auto max-w-sm text-base sm:text-lg">
                Discover little worlds and adventures ready to read.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>
    </main>
  )
}