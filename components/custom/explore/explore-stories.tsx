"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react"
import { ArrowLeft, Maximize2 } from "lucide-react"

import { ExploreReader } from "@/components/custom/explore/explore-reader"
import { StoryDialog } from "@/components/custom/explore/story-dialog"
import { StoryList } from "@/components/custom/explore/story-list"
import { StoryCard } from "@/components/custom/stories/story-card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { STORY_GENRES } from "@/lib/stories/genres"
import type { StoryCatalog, StoryDetails } from "@/lib/stories/types"

interface ExploreStoriesProps {
  catalog: StoryCatalog
  query: string
  genre: string
  heading?: string
  initialStoryId?: string | null
  emptyTitle?: string
  emptyDescription?: string
}

type ExploreView = { mode: "grid" } | { mode: "split" | "fullscreen"; storyId: string }
type Result =
  { status: "loading" } | { status: "error" } | { status: "success"; story: StoryDetails }

const desktopQuery = "(min-width: 48rem)"

function subscribeToDesktop(change: () => void) {
  const media = window.matchMedia(desktopQuery)
  media.addEventListener("change", change)
  return () => media.removeEventListener("change", change)
}

export function ExploreStories({
  catalog,
  query,
  genre,
  heading = "Explore stories.",
  initialStoryId = null,
  emptyTitle = "No stories yet",
  emptyDescription = "Create your first story and start exploring.",
}: ExploreStoriesProps) {
  const router = useRouter()
  const pathname = usePathname()
  const desktop = useSyncExternalStore(
    subscribeToDesktop,
    () => window.matchMedia(desktopQuery).matches,
    () => false,
  )
  const hasInitialStory = Boolean(
    initialStoryId && catalog.stories.some((story) => story.id === initialStoryId),
  )
  const [view, setView] = useState<ExploreView>(
    hasInitialStory && initialStoryId
      ? { mode: "split", storyId: initialStoryId }
      : { mode: "grid" },
  )
  const [result, setResult] = useState<Result>({ status: "loading" })
  const [retry, setRetry] = useState(0)
  const [isPending, startTransition] = useTransition()
  const search = useRef<HTMLInputElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const opener = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const fullscreen = useRef<HTMLButtonElement>(null)
  const scrollPosition = useRef(0)
  const restoreFullscreen = useRef(false)

  const { stories, total, page, pageCount } = catalog
  const selectedId = view.mode === "grid" ? null : view.storyId
  const selected = stories.find((story) => story.id === selectedId)
  const dialogOpen = !desktop || view.mode === "fullscreen"
  const showSplit = Boolean(selected && !dialogOpen)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function updateFilters(value: string, category: string, nextPage = 1) {
    window.clearTimeout(timer.current)
    const params = new URLSearchParams()
    if (value.trim()) params.set("query", value.trim())
    if (category) params.set("genre", category)
    if (nextPage > 1) params.set("page", String(nextPage))
    const suffix = params.toString()
    startTransition(() => {
      router.replace(suffix ? pathname + "?" + suffix : pathname, { scroll: false })
    })
  }

  useEffect(() => {
    if (!selectedId) return
    const controller = new AbortController()
    async function loadStory(id: string) {
      try {
        const response = await fetch("/api/stories/" + encodeURIComponent(id), {
          signal: controller.signal,
          cache: "no-store",
        })
        if (!response.ok) throw new Error("Could not load story")
        const story: StoryDetails = await response.json()
        const pages = story?.content?.pages
        if (
          story?.id !== id ||
          !Array.isArray(pages) ||
          !pages.length ||
          pages.some((p) => typeof p?.text !== "string" || typeof p?.heading !== "string") ||
          typeof story.content.moral !== "string"
        ) {
          throw new Error("Invalid story content")
        }
        if (!controller.signal.aborted) setResult({ status: "success", story })
      } catch {
        if (!controller.signal.aborted) setResult({ status: "error" })
      }
    }
    void loadStory(selectedId)
    return () => controller.abort()
  }, [selectedId, retry])

  useLayoutEffect(() => {
    if (view.mode === "grid" && opener.current) {
      window.scrollTo({ top: scrollPosition.current, behavior: "instant" })
      opener.current.focus({ preventScroll: true })
      opener.current = null
    }
  }, [view.mode])

  useLayoutEffect(() => {
    if (!showSplit) return
    const target = restoreFullscreen.current ? fullscreen : back
    target.current?.focus({ preventScroll: true })
    restoreFullscreen.current = false
  }, [showSplit])

  function selectStory(storyId: string) {
    if (storyId === selectedId) return
    setResult({ status: "loading" })
    setView({ mode: "split", storyId })
  }

  function openStory(storyId: string, button: HTMLButtonElement) {
    window.clearTimeout(timer.current)
    if (search.current) search.current.value = query
    opener.current = button
    scrollPosition.current = window.scrollY
    selectStory(storyId)
  }

  function closeReader() {
    setView({ mode: "grid" })
    if (initialStoryId) {
      const params = new URLSearchParams(window.location.search)
      if (params.has("story")) {
        params.delete("story")
        const suffix = params.toString()
        router.replace(suffix ? `${pathname}?${suffix}` : pathname, { scroll: false })
      }
    }
  }

  function closeDialog() {
    if (desktop && selected) {
      restoreFullscreen.current = true
      setView({ mode: "split", storyId: selected.id })
    } else closeReader()
  }

  function renderStory() {
    if (result.status === "error") {
      return (
        <div className="space-y-4 py-12 text-center">
          <p role="alert">Could not load this story.</p>
          <Button
            variant="outline"
            onClick={() => {
              setResult({ status: "loading" })
              setRetry((value) => value + 1)
            }}
          >
            Try again
          </Button>
        </div>
      )
    }
    if (result.status !== "success" || result.story.id !== selectedId) {
      return (
        <p role="status" className="py-12 text-center text-muted-foreground">
          Loading story…
        </p>
      )
    }
    return <ExploreReader story={result.story} />
  }

  return (
    <section
      data-explore-reading={showSplit ? "" : undefined}
      className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col"
    >
      <div hidden={Boolean(selected)} className="space-y-6">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{heading}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            ref={search}
            type="search"
            aria-label="Search stories"
            placeholder="Search stories"
            defaultValue={query}
            onChange={(event) => {
              const value = event.currentTarget.value
              window.clearTimeout(timer.current)
              timer.current = window.setTimeout(() => updateFilters(value, genre), 350)
            }}
            className="w-full sm:w-56"
          />
          <select
            aria-label="Genre"
            value={genre}
            disabled={isPending}
            onChange={(event) =>
              updateFilters(search.current?.value ?? query, event.target.value)
            }
            className="h-9 w-full rounded-xl border border-input bg-card px-3 text-sm text-card-foreground sm:w-auto"
          >
            <option value="">All genres</option>
            {STORY_GENRES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <p role="status" className="ml-auto text-sm text-muted-foreground">
            {isPending ? "Loading…" : total + (total === 1 ? " story" : " stories")}
          </p>
        </div>

        {stories.length > 0 ? (
          <div
            inert={isPending}
            aria-busy={isPending}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {stories.map((story) => (
              <StoryCard key={story.id} story={story} onOpen={openStory} />
            ))}
          </div>
        ) : query || genre || page > 1 ? (
          <div className="space-y-4 py-12 text-center">
            <p className="text-muted-foreground">No stories match your filters.</p>
            <Button
              variant="outline"
              onClick={() => {
                if (search.current) search.current.value = ""
                updateFilters("", "")
                search.current?.focus()
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <Card>
            <CardContent className="space-y-4 py-12 text-center">
              <h2 className="text-2xl font-semibold">{emptyTitle}</h2>
              <p className="text-muted-foreground">
                {emptyDescription}
              </p>
              <Link href="/generate" className={buttonVariants()}>
                Generate a story
              </Link>
            </CardContent>
          </Card>
        )}

        {pageCount > 1 && (
          <nav aria-label="Story pages" className="flex items-center justify-center gap-3">
            <Button
              variant="outline"
              disabled={page <= 1 || isPending}
              onClick={() => updateFilters(query, genre, page - 1)}
            >
              Previous
            </Button>
            <span aria-live="polite" className="text-sm text-muted-foreground">
              {page} / {pageCount}
            </span>
            <Button
              variant="outline"
              disabled={page >= pageCount || isPending}
              onClick={() => updateFilters(query, genre, page + 1)}
            >
              Next
            </Button>
          </nav>
        )}
      </div>

      {showSplit && selected && (
        <div className="grid min-h-0 flex-1 grid-cols-12 gap-6">
          <Card className="col-span-8 flex min-h-0 min-w-0 flex-col">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        ref={back}
                        variant="ghost"
                        size="icon"
                        aria-label="Back to stories"
                        onClick={closeReader}
                      />
                    }
                  >
                    <ArrowLeft />
                  </TooltipTrigger>
                  <TooltipContent>Back to stories</TooltipContent>
                </Tooltip>
                <div className="min-w-0 flex-1 space-y-1">
                  <h1 className="text-2xl font-bold tracking-tight">{selected.title}</h1>
                  <p className="text-sm text-muted-foreground">
                    {selected.genres.length > 0 && <>{selected.genres.join(", ")} · </>}
                    {selected.length_minutes} min read
                  </p>
                </div>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        ref={fullscreen}
                        variant="ghost"
                        size="icon"
                        aria-label="Open fullscreen"
                        onClick={() => setView({ mode: "fullscreen", storyId: selected.id })}
                      />
                    }
                  >
                    <Maximize2 />
                  </TooltipTrigger>
                  <TooltipContent>Open fullscreen</TooltipContent>
                </Tooltip>
              </div>
            </CardHeader>
            <ScrollArea key={selected.id} className="min-h-0 flex-1">
              <CardContent className="pb-6">{renderStory()}</CardContent>
            </ScrollArea>
          </Card>
          <div className="col-span-4 min-h-0 min-w-0">
            <StoryList stories={stories} selected={selected.id} onSelect={selectStory} />
          </div>
        </div>
      )}

      {dialogOpen && selected && (
        <StoryDialog
          story={selected}
          desktop={desktop}
          onClose={closeDialog}
          returnFocus={desktop ? fullscreen : opener}
        >
          {renderStory()}
        </StoryDialog>
      )}
    </section>
  )
}
