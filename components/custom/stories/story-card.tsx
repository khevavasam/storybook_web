import Image from "next/image"

import { Card } from "@/components/ui/card"
import { readingTime, type ExploreStory } from "@/lib/stories/explore-mocks"

export function StoryCard({
  story,
  onOpen,
}: {
  story: ExploreStory
  onOpen: (id: string, opener: HTMLButtonElement) => void
}) {
  return (
    <Card className="relative aspect-[9/8] overflow-hidden py-0">
      <Image
        src={story.cover}
        alt=""
        fill
        sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 92vw"
        className="object-cover"
      />
      <button
        type="button"
        onClick={(event) => onOpen(story.id, event.currentTarget)}
        className="absolute inset-0 flex flex-col items-start justify-end bg-linear-to-t from-black/95 via-black/55 to-transparent p-5 text-left text-white hover:from-black focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      >
        <span className="flex items-center gap-2 text-sm">
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-medium">{story.genre}</span>
          {readingTime}
        </span>
        <span className="mt-2 text-2xl leading-tight font-bold tracking-tight lg:text-3xl">
          {story.title}
        </span>
      </button>
    </Card>
  )
}
