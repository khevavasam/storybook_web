import { StoryCover } from "@/components/custom/stories/story-cover"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { StoryDetails } from "@/lib/stories/types"

interface ExploreReaderProps {
  story: StoryDetails
}

export function ExploreReader({ story }: ExploreReaderProps) {
  const { pages, moral } = story.content

  return (
    <article className="mx-auto max-w-prose space-y-8">
      <StoryCover
        src={story.image_url}
        className="aspect-video w-full rounded-xl"
        sizes="(min-width: 768px) 65ch, 100vw"
      />

      <div className="space-y-8">
        {pages.map((page) => (
          <section
            key={page.pageNumber}
            className="space-y-3"
          >
            {page.heading && (
              <h2 className="text-xl font-semibold tracking-tight">
                {page.heading}
              </h2>
            )}

            <p className="whitespace-pre-line text-lg leading-relaxed">
              {page.text}
            </p>
          </section>
        ))}
      </div>

      {moral && (
        <Card className="bg-secondary">
          <CardHeader>
            <CardTitle>Moral of the story</CardTitle>
          </CardHeader>

          <CardContent>
            <p className="leading-relaxed">{moral}</p>
          </CardContent>
        </Card>
      )}
    </article>
  )
}
