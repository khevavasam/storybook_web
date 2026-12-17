import { StoryCover } from "@/components/custom/stories/story-cover"
import { Card } from "@/components/ui/card"
import type { StoryPreview } from "@/lib/stories/types"

interface StoryCardProps {
  story: StoryPreview
  onOpen: (id: string, opener: HTMLButtonElement) => void
}

export function StoryCard({ story, onOpen }: StoryCardProps) {
  return (
    <Card className="relative aspect-[9/8] overflow-hidden py-0">
      <StoryCover
        src={story.image_url}
        className="h-full w-full"
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      />

      <button
        type="button"
        onClick={(event) => onOpen(story.id, event.currentTarget)}
        className="absolute inset-0 flex cursor-pointer flex-col items-start justify-end bg-linear-to-t from-black/95 via-black/55 to-transparent p-5 text-left text-white hover:from-black focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      >
        <span className="flex flex-wrap items-center gap-2 text-sm">
          {story.genres.slice(0, 2).map((genre) => (
            <span
              key={genre}
              className="rounded-full bg-white/20 px-2.5 py-0.5 font-medium"
            >
              {genre}
            </span>
          ))}

          <span>{story.length_minutes} min read</span>
        </span>

        <span className="mt-2 text-2xl leading-tight font-bold tracking-tight lg:text-3xl">
          {story.title}
        </span>
      </button>
    </Card>
  )
}
