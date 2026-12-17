"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PageHeading } from "@/components/custom/page-heading"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4" />
      <path d="M22 5h-4" />
    </svg>
  )
}

function LoaderIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}

const STORY_GENRES = [
  "Bedtime",
  "Adventure",
  "Fantasy",
  "Mystery",
  "Sci-Fi",
] as const

const STORY_LENGTHS = [
  { value: "3", label: "3 min", description: "Short · ~3 minute read" },
  { value: "5", label: "5 min", description: "Medium · ~5 minute read" },
  { value: "10", label: "10 min", description: "Long · ~10 minute read" },
] as const

const SURPRISE_PROMPTS = [
  "A little fox who dreams of visiting the moon...",
  "A sleepy cloud who lost its way home before bedtime...",
  "Two brave hedgehogs who discover a glowing lantern in the forest...",
  "A tiny submarine exploring a city of singing whales...",
  "A curious owl who collects fallen stars in a glass jar...",
]

export default function GeneratePage() {
  const router = useRouter()
  const [prompt, setPrompt] = useState("")
  const [genres, setGenres] = useState<string[]>(["Fantasy"])
  const [storyLength, setStoryLength] = useState<string>("3")
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedLength =
    STORY_LENGTHS.find((item) => item.value === storyLength) ?? STORY_LENGTHS[0]

  function handleSurpriseMe() {
    const otherPrompts = SURPRISE_PROMPTS.filter((p) => p !== prompt)
    const nextPrompt =
      otherPrompts[Math.floor(Math.random() * otherPrompts.length)] ??
      SURPRISE_PROMPTS[0]
    setPrompt(nextPrompt)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!prompt.trim() || isGenerating) return

    setError(null)
    setIsGenerating(true)
    try {
      const response = await fetch("/api/stories/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          genres,
          lengthMinutes: Number(storyLength),
        }),
      })

      const data = (await response.json()) as { id?: string; error?: string }
      if (!response.ok || !data.id) {
        setError(data.error ?? "Failed to generate story. Please try again.")
        return
      }

      router.push(`/stories/${data.id}`)
    } catch {
      setError("Network error while generating your story. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const canSubmit = prompt.trim().length > 0 && !isGenerating

  return (
    <div className="space-y-6">
      <PageHeading>Generate a story</PageHeading>

      <Card className="mx-auto w-full max-w-2xl rounded-3xl border-border/80 bg-card/60 shadow-sm">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Prompt Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="story-prompt" className="text-sm font-semibold">
                  What is your story about?
                </Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleSurpriseMe}
                  className="h-auto gap-1.5 px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <SparklesIcon className="h-3.5 w-3.5" />
                  Surprise me
                </Button>
              </div>

              <Textarea
                id="story-prompt"
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A little fox who dreams of visiting the moon..."
                className="min-h-[120px] resize-none rounded-xl bg-muted/20"
              />

              <p className="text-xs text-muted-foreground">
                {prompt.length} {prompt.length === 1 ? "character" : "characters"}
              </p>
            </div>

            {/* Story Genres (Multiple Choice) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">Story genres</Label>
                <span className="text-xs text-muted-foreground">
                  Select one or more
                </span>
              </div>
              <ToggleGroup
                multiple
                value={genres}
                onValueChange={setGenres}
                className="flex flex-wrap justify-start gap-2"
              >
                {STORY_GENRES.map((genre) => (
                  <ToggleGroupItem
                    key={genre}
                    value={genre}
                    variant="outline"
                    className="rounded-full px-4 text-xs sm:text-sm data-[state=on]:border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background"
                  >
                    {genre}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>

            {/* Story Length (3 / 5 / 10 min) */}
            <div className="space-y-2.5">
              <Label className="block text-sm font-semibold">
                Story length
              </Label>
              <ToggleGroup
                value={storyLength ? [storyLength] : []}
                onValueChange={(values) => {
                  if (values[0]) setStoryLength(values[0])
                }}
                className="flex flex-wrap justify-start gap-2"
              >
                {STORY_LENGTHS.map((item) => (
                  <ToggleGroupItem
                    key={item.value}
                    value={item.value}
                    className="rounded-full px-4 text-xs text-muted-foreground sm:text-sm data-[state=on]:bg-muted data-[state=on]:text-foreground"
                  >
                    {item.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <p className="text-xs text-muted-foreground">
                {selectedLength.description}
              </p>
            </div>

            {/* Submit */}
            <div className="space-y-3 pt-2">
              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
                >
                  {error}
                </p>
              )}
              <Button
                type="submit"
                size="lg"
                disabled={!canSubmit}
                className="w-full gap-2 rounded-full"
              >
                {isGenerating ? (
                  <>
                    <LoaderIcon className="h-4 w-4 animate-spin" />
                    Generating story...
                  </>
                ) : (
                  <>
                    <SparklesIcon className="h-4 w-4" />
                    Generate story
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                Powered by Gemini · Saved automatically to your library
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}