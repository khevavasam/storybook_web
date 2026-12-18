import { Suspense } from "react"

import { ExploreStories } from "@/components/custom/explore/explore-stories"
import { getUserStories } from "@/lib/stories/queries"
import { requireUser } from "@/lib/supabase/server"

type LibraryPageProps = {
  searchParams: Promise<{
    query?: string
    genre?: string
    page?: string
    story?: string
  }>
}

async function LibraryCatalog({ searchParams }: LibraryPageProps) {
  const [userId, params] = await Promise.all([requireUser(), searchParams])

  const query = params.query?.trim() ?? ""
  const genre = params.genre?.trim() ?? ""
  const page = Number(params.page) || 1
  const storyId = params.story?.trim() || null

  const catalog = await getUserStories(userId, {
    query,
    genre,
    page,
  })

  return (
    <ExploreStories
      catalog={catalog}
      query={query}
      genre={genre}
      heading="My library."
      initialStoryId={storyId}
      emptyTitle="Your library is empty"
      emptyDescription="Stories you generate will appear here automatically."
    />
  )
}

export default function LibraryPage({ searchParams }: LibraryPageProps) {
  return (
    <Suspense fallback={<p role="status">Loading your library…</p>}>
      <LibraryCatalog searchParams={searchParams} />
    </Suspense>
  )
}
