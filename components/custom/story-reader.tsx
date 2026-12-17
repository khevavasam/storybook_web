"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { StoryRecord } from "@/lib/stories/types"

const PAGE_GRADIENTS = [
  "from-amber-500/20 via-orange-500/10 to-rose-500/20",
  "from-emerald-500/20 via-teal-500/10 to-cyan-500/20",
  "from-indigo-500/20 via-violet-500/10 to-purple-500/20",
  "from-sky-500/20 via-blue-500/10 to-indigo-500/20",
]

export function StoryReader({ story }: { story: StoryRecord }) {
  const pages = story.content?.pages ?? []
  const [pageIndex, setPageIndex] = useState(0)
  const [focusMode, setFocusMode] = useState(false)

  useEffect(() => {
    if (!focusMode) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setFocusMode(false)
      if (e.key === "ArrowRight") {
        setPageIndex((i) => Math.min(pages.length - 1, i + 1))
      }
      if (e.key === "ArrowLeft") {
        setPageIndex((i) => Math.max(0, i - 1))
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [focusMode, pages.length])

  if (pages.length === 0) {
    return (
      <Card className="rounded-3xl">
        <CardContent className="space-y-4 p-8 text-center">
          <p className="text-muted-foreground">
            This story does not have any pages yet.
          </p>
          <Link
            href="/generate"
            className={buttonVariants({ className: "rounded-full" })}
          >
            Create another story
          </Link>
        </CardContent>
      </Card>
    )
  }

  const currentPage = pages[pageIndex] ?? pages[0]
  const isFirst = pageIndex === 0
  const isLast = pageIndex === pages.length - 1
  const gradient = PAGE_GRADIENTS[pageIndex % PAGE_GRADIENTS.length]

  const readerBody = (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Left pane: Illustration canvas */}
      <Card className="overflow-hidden rounded-3xl border-border/80">
        <CardContent className="flex h-full min-h-[320px] flex-col justify-between p-6">
          {story.image_url ? (
            <img
              src={story.image_url}
              alt={story.title}
              className="h-full w-full flex-1 rounded-2xl object-cover"
            />
          ) : (
            <div
              className={`flex flex-1 flex-col items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} p-6 text-center`}
            >
              <span className="mb-3 rounded-full border border-border/60 bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground">
                Page {currentPage.pageNumber} of {pages.length}
              </span>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                {currentPage.illustrationPrompt}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Right pane: Story text & navigation */}
      <Card className="rounded-3xl border-border/80">
        <CardContent className="flex h-full min-h-[320px] flex-col justify-between gap-6 p-6 sm:p-8">
          <div className="space-y-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Chapter {currentPage.pageNumber}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight">
              {currentPage.heading}
            </h2>
            <p className="text-base leading-relaxed text-foreground/90 sm:text-lg">
              {currentPage.text}
            </p>

            {isLast && story.content.moral && (
              <>
                <Separator className="my-4" />
                <p className="text-sm italic text-muted-foreground">
                  {story.content.moral}
                </p>
              </>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={isFirst}
              onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
            >
              Previous
            </Button>
            <span className="text-xs text-muted-foreground">
              {pageIndex + 1} / {pages.length}
            </span>
            <Button
              type="button"
              className="rounded-full"
              disabled={isLast}
              onClick={() =>
                setPageIndex((i) => Math.min(pages.length - 1, i + 1))
              }
            >
              Next page
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{story.length_minutes} min read</span>
            {story.genres.map((genre) => (
              <span
                key={genre}
                className="rounded-full border border-border px-2.5 py-0.5"
              >
                {genre}
              </span>
            ))}
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{story.title}</h1>
          {story.summary && (
            <p className="max-w-2xl text-sm text-muted-foreground">
              {story.summary}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => setFocusMode(true)}
          >
            Focus Mode
          </Button>
          <Link
            href="/library"
            className={buttonVariants({
              variant: "outline",
              className: "rounded-full",
            })}
          >
            My Library
          </Link>
          <Link
            href="/generate"
            className={buttonVariants({ className: "rounded-full" })}
          >
            New Story
          </Link>
        </div>
      </div>

      {/* Split View */}
      {readerBody}

      {/* Focus Mode Overlay */}
      {focusMode && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-background px-4 py-8 sm:px-8">
          <div className="mx-auto flex max-w-5xl flex-col gap-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Focus Mode</p>
                <h2 className="text-lg font-semibold">{story.title}</h2>
              </div>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => setFocusMode(false)}
              >
                Exit Focus Mode (Esc)
              </Button>
            </div>
            {readerBody}
          </div>
        </div>
      )}
    </div>
  )
}
