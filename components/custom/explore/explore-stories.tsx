"use client"

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { ArrowLeft, Maximize2 } from "lucide-react"

import { ExploreReader } from "@/components/custom/explore/explore-reader"
import { StoryDialog } from "@/components/custom/explore/story-dialog"
import { StoryList } from "@/components/custom/explore/story-list"
import { StoryCard } from "@/components/custom/stories/story-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { readingTime, stories } from "@/lib/stories/explore-mocks"

type ExploreView = { mode: "grid" } | { mode: "split" | "fullscreen"; storyId: string }

const perPage = 12
const desktopQuery = "(min-width: 48rem)"

function subscribeToDesktop(change: () => void) {
  const media = window.matchMedia(desktopQuery)
  media.addEventListener("change", change)
  return () => media.removeEventListener("change", change)
}

export function ExploreStories() {
  const desktop = useSyncExternalStore(subscribeToDesktop, () => window.matchMedia(desktopQuery).matches, () => false)
  const [view, setView] = useState<ExploreView>({ mode: "grid" })
  const [query, setQuery] = useState("")
  const [genre, setGenre] = useState("")
  const [page, setPage] = useState(1)

  const opener = useRef<{ button: HTMLButtonElement; scroll: number } | null>(null)
  const search = useRef<HTMLInputElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const fullscreen = useRef<HTMLButtonElement>(null)
  const restoreFullscreen = useRef(false)

  const filtered = stories.filter((story) =>
    (!genre || story.genre === genre) && story.title.toLowerCase().includes(query.trim().toLowerCase())
  )
  const pageCount = Math.ceil(filtered.length / perPage)
  const visible = filtered.slice((page - 1) * perPage, page * perPage)
  const selected = view.mode === "grid" ? undefined : stories.find((story) => story.id === view.storyId)
  const dialogOpen = Boolean(selected && (!desktop || view.mode === "fullscreen"))
  const showSplit = Boolean(desktop && selected)

  useLayoutEffect(() => {
    if (view.mode === "grid" && opener.current) {
      const { button, scroll } = opener.current
      opener.current = null
      window.scrollTo({ top: scroll, behavior: "instant" })
      button.focus({ preventScroll: true })
    }
  }, [view.mode])

  useLayoutEffect(() => {
    if (showSplit && !dialogOpen && !restoreFullscreen.current) back.current?.focus()
  }, [showSplit, dialogOpen])

  function openStory(storyId: string, button: HTMLButtonElement) {
    opener.current = { button, scroll: window.scrollY }
    setView({ mode: "split", storyId })
  }

  function closeReader() {
    setView({ mode: "grid" })
  }

  function closeDialog() {
    if (desktop && selected) {
      restoreFullscreen.current = true
      setView({ mode: "split", storyId: selected.id })
    } else {
      closeReader()
    }
  }

  return (
    <section
      data-explore-reading={showSplit ? "" : undefined}
      className={showSplit ? "flex min-h-0 flex-1 flex-col" : "mx-auto max-w-6xl space-y-6"}
    >
      <div hidden={Boolean(selected)} className="space-y-6">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Explore stories.</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            ref={search}
            type="search"
            aria-label="Search stories"
            placeholder="Search stories"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(1) }}
            className="w-full sm:w-56"
          />
          <select
            aria-label="Genre"
            value={genre}
            onChange={(event) => { setGenre(event.target.value); setPage(1) }}
            className="h-9 rounded-xl border border-input bg-card px-3 text-sm text-card-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <option value="">All genres</option>
            <option>Bedtime</option>
            <option>Fantasy</option>
            <option>Adventure</option>
          </select>
          <p role="status" className="ml-auto text-sm text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "story" : "stories"}
          </p>
        </div>

        {visible.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((story) => <StoryCard key={story.id} story={story} onOpen={openStory} />)}
          </div>
        ) : (
          <div className="space-y-3 py-12 text-center">
            <p className="text-muted-foreground">No stories match your filters.</p>
            <Button variant="outline" onClick={() => {
              setQuery("")
              setGenre("")
              setPage(1)
              search.current?.focus()
            }}>Clear filters</Button>
          </div>
        )}

        {pageCount > 1 && (
          <nav aria-label="Story pages" className="flex items-center justify-center gap-3">
            <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span aria-live="polite" className="text-sm text-muted-foreground">{page} / {pageCount}</span>
            <Button variant="outline" disabled={page === pageCount} onClick={() => setPage(page + 1)}>Next</Button>
          </nav>
        )}
      </div>

      {selected && (
        <TooltipProvider delay={350}>
          {showSplit && (
            <div className="grid min-h-0 flex-1 grid-cols-12 grid-rows-1 gap-6">
              <article className="col-span-8 min-h-0 min-w-0">
                <Card className="h-full min-h-0">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Tooltip>
                        <TooltipTrigger
                          aria-label="Back to stories"
                          render={<Button ref={back} variant="ghost" size="icon" onClick={closeReader} />}
                        >
                          <ArrowLeft aria-hidden="true" />
                        </TooltipTrigger>
                        <TooltipContent side="bottom">Back to stories</TooltipContent>
                      </Tooltip>
                      <div className="min-w-0 flex-1">
                        <h1 className="text-2xl font-bold tracking-tight">{selected.title}</h1>
                        <p className="text-sm text-muted-foreground">{selected.genre} · {readingTime}</p>
                      </div>
                      <Tooltip>
                        <TooltipTrigger
                          aria-label="Open fullscreen"
                          render={
                            <Button
                              ref={fullscreen}
                              variant="ghost"
                              size="icon"
                              onClick={() => setView({ mode: "fullscreen", storyId: selected.id })}
                            />
                          }
                        >
                          <Maximize2 aria-hidden="true" />
                        </TooltipTrigger>
                        <TooltipContent side="bottom">Open fullscreen</TooltipContent>
                      </Tooltip>
                    </div>
                  </CardHeader>
                  <ScrollArea key={selected.id} className="min-h-0 flex-1">
                    {!dialogOpen && (
                      <CardContent>
                        <ExploreReader story={selected} />
                      </CardContent>
                    )}
                  </ScrollArea>
                </Card>
              </article>
              <StoryList stories={filtered} selected={selected.id} onSelect={(storyId) => setView({ mode: "split", storyId })} />
            </div>
          )}
          <StoryDialog
            story={selected}
            desktop={desktop}
            open={dialogOpen}
            onClose={closeDialog}
            finalFocus={() => {
              if (!restoreFullscreen.current) return false
              restoreFullscreen.current = false
              return fullscreen.current ?? false
            }}
          />
        </TooltipProvider>
      )}
    </section>
  )
}
