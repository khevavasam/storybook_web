import { useLayoutEffect, useRef } from "react"

import { StoryCover } from "@/components/custom/stories/story-cover"
import { Item } from "@/components/ui/item"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { StoryPreview } from "@/lib/stories/types"
import { cn } from "@/lib/utils"

interface StoryListProps {
  stories: StoryPreview[]
  selected: string
  onSelect: (id: string) => void
}

export function StoryList({
  stories,
  selected,
  onSelect,
}: StoryListProps) {
  const activeItem = useRef<HTMLLIElement>(null)

  useLayoutEffect(() => {
    activeItem.current?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    })
  }, [selected])

  return (
    <aside className="flex h-full min-h-0 min-w-0 flex-col gap-4">
      <h2 className="text-xl font-semibold">
        More stories
      </h2>

      <ScrollArea className="min-h-0 flex-1">
        <ul className="space-y-3 p-1 pr-3">
          {stories.map((story) => {
            const isSelected = story.id === selected

            return (
              <li
                key={story.id}
                ref={isSelected ? activeItem : undefined}
              >
                <Item
                  variant="outline"
                  render={<button type="button" />}
                  aria-current={isSelected ? "true" : undefined}
                  onClick={() => onSelect(story.id)}
                  className={cn(
                    "cursor-pointer flex-nowrap bg-card text-left hover:bg-accent",
                    isSelected && "border-primary bg-secondary"
                  )}
                >
                  <StoryCover
                    src={story.image_url}
                    className="size-18 shrink-0 rounded-lg"
                    sizes="5rem"
                  />

                  <span className="min-w-0 flex-1 space-y-1">
                    <span
                      className={cn(
                        "block font-semibold leading-tight",
                        isSelected && "text-primary"
                      )}
                    >
                      {story.title}
                    </span>

                    <span className="block text-sm text-muted-foreground">
                      {story.genres.length > 0 && (
                        <>{story.genres[0]} · </>
                      )}

                      {story.length_minutes} min read
                    </span>
                  </span>
                </Item>
              </li>
            )
          })}
        </ul>
      </ScrollArea>
    </aside>
  )
}
