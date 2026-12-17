import { Suspense } from "react"
import { StoryDetails } from "@/components/custom/story-details"

export default function StoryPage({ params }: PageProps<"/stories/[id]">) {
  return (
    <Suspense fallback={<p role="status">Loading story…</p>}>
      <StoryDetails params={params} />
    </Suspense>
  )
}
