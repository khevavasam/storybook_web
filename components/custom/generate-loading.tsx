"use client"

import { useEffect, useState } from "react"
import { Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

const LOADING_MESSAGES = [
  "A little magic is happening...",
  "Weaving your characters and world...",
  "Writing the story chapters...",
  "Painting the storybook cover...",
  "Adding the finishing touches...",
] as const

interface GenerateLoadingProps {
  genres: string[]
  lengthMinutes: number
  onCancel: () => void
}

export function GenerateLoading({
  genres,
  lengthMinutes,
  onCancel,
}: GenerateLoadingProps) {
  const [progress, setProgress] = useState(14)
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    const progressTimer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) return prev
        const step = prev < 50 ? 6 : prev < 78 ? 3 : 1
        return Math.min(92, prev + step)
      })
    }, 500)

    const messageTimer = window.setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length)
    }, 2600)

    return () => {
      window.clearInterval(progressTimer)
      window.clearInterval(messageTimer)
    }
  }, [])

  return (
    <div className="flex min-h-[calc(100dvh-11rem)] items-center justify-center py-8">
      <Card className="w-full max-w-lg rounded-3xl border-border/80 bg-card shadow-sm">
        <CardContent className="flex flex-col items-center gap-6 px-6 py-12 text-center sm:px-10">
          <div className="flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
            <Sparkles className="size-7 animate-pulse" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {LOADING_MESSAGES[messageIndex]}
            </h1>
            <p className="text-sm text-muted-foreground">
              We&apos;re creating your story. This may take a moment.
            </p>
          </div>

          <div className="w-full max-w-xs space-y-3">
            <Progress
              value={progress}
              aria-label="Story generation progress"
              className="w-full"
            />
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <span>{lengthMinutes} min read</span>
              {genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full bg-muted px-2.5 py-0.5 text-foreground/80"
                >
                  {genre}
                </span>
              ))}
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="rounded-full px-6"
          >
            Cancel
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
