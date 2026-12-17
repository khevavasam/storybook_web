import { Suspense } from "react"
import Link from "next/link"
import { PageHeading } from "@/components/custom/page-heading"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { StoryRecord } from "@/lib/stories/types"
import { currentUserId, serverClient } from "@/lib/supabase/server"

async function LibraryStories() {
  const userId = await currentUserId()
  if (!userId) return null

  const supabase = await serverClient()
  const { data, error } = await supabase
    .from("stories")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    return (
      <Card className="rounded-3xl">
        <CardContent className="space-y-3 p-6">
          <p className="text-sm font-medium text-destructive">
            Could not load your library: {error.message}
          </p>
          <p className="text-xs text-muted-foreground">
            Make sure you have run <code>supabase/stories.sql</code> in your
            Supabase SQL Editor.
          </p>
        </CardContent>
      </Card>
    )
  }

  const stories = (data ?? []) as StoryRecord[]

  if (stories.length === 0) {
    return (
      <Card className="rounded-3xl border-border/80 bg-card/60">
        <CardContent className="space-y-4 p-8 text-center">
          <h2 className="text-lg font-semibold">Your library is empty</h2>
          <p className="text-sm text-muted-foreground">
            Stories you generate with Gemini will appear here automatically.
          </p>
          <Link
            href="/generate"
            className={buttonVariants({ className: "rounded-full" })}
          >
            Create your first story
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stories.map((story) => (
        <Link key={story.id} href={`/stories/${story.id}`} className="group">
          <Card className="h-full rounded-3xl border-border/80 transition-colors group-hover:border-foreground/40">
            <CardContent className="flex h-full flex-col justify-between gap-4 p-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  <span>{story.length_minutes} min</span>
                  {story.genres.slice(0, 2).map((genre) => (
                    <span
                      key={genre}
                      className="rounded-full border border-border px-2 py-0.5"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
                <h2 className="text-lg font-semibold tracking-tight group-hover:underline">
                  {story.title}
                </h2>
                <p className="line-clamp-3 text-sm text-muted-foreground">
                  {story.summary}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                {new Date(story.created_at).toLocaleDateString()}
              </p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}

export default function LibraryPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageHeading>My Library</PageHeading>
        <Link
          href="/generate"
          className={buttonVariants({ className: "rounded-full" })}
        >
          New Story
        </Link>
      </div>
      <Suspense fallback={<p role="status">Loading your stories…</p>}>
        <LibraryStories />
      </Suspense>
    </div>
  )
}
