import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { StoryReader } from "@/components/custom/story-reader"
import type { StoryRecord } from "@/lib/stories/types"
import { serverClient } from "@/lib/supabase/server"

export async function StoryDetails({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await serverClient()

  const { data, error } = await supabase
    .from("stories")
    .select("*")
    .eq("id", id)
    .single()

  if (error || !data) {
    return (
      <Card className="mx-auto max-w-lg rounded-3xl">
        <CardContent className="space-y-4 p-8 text-center">
          <h2 className="text-xl font-semibold">Story not found</h2>
          <p className="text-sm text-muted-foreground">
            We could not load this story. It may have been deleted or belong to
            another account.
          </p>
          <div className="flex justify-center gap-3 pt-2">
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
              Create Story
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  return <StoryReader story={data as StoryRecord} />
}
