import Image from "next/image"

import type { ExploreStory } from "@/lib/stories/explore-mocks"

export function ExploreReader({ story }: { story: ExploreStory }) {
  return (
    <div className="mx-auto max-w-prose space-y-5">
      <div className="relative aspect-video overflow-hidden rounded-xl">
        <Image src={story.cover} alt="" fill sizes="(min-width: 768px) 640px, 90vw" className="object-cover" />
      </div>
      <div className="space-y-5 text-lg leading-relaxed">
        {story.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </div>
  )
}
