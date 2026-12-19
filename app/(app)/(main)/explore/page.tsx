import { Suspense } from "react"

import { ExploreStories } from "@/components/custom/explore/explore-stories"
import { getStories } from "@/lib/stories/queries"

type ExplorePageProps = {
  searchParams: Promise<{
    query?: string
    genre?: string
    page?: string
  }>
}

async function ExploreCatalog({ searchParams }: ExplorePageProps) {
  const params = await searchParams

  const query = params.query?.trim() ?? ""
  const genre = params.genre?.trim() ?? ""
  const page = Number(params.page) || 1

  const catalog = await getStories({
    query,
    genre,
    page,
  })

  return (
    <ExploreStories
      catalog={catalog}
      query={query}
      genre={genre}
    />
  )
}

export default function ExplorePage({ searchParams }: ExplorePageProps) {
  return (
    <Suspense fallback={<p role="status">Loading stories…</p>}>
      <ExploreCatalog searchParams={searchParams} />
    </Suspense>
  )
}
