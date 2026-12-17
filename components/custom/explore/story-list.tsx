import Image from "next/image"
import { useLayoutEffect, useRef } from "react"

import { Item } from "@/components/ui/item"
import { ScrollArea } from "@/components/ui/scroll-area"
import { readingTime, type ExploreStory } from "@/lib/stories/explore-mocks"
import { cn } from "@/lib/utils"

export function StoryList({
  stories,
  selected,
  onSelect,
}: {
  stories: ExploreStory[]
  selected: string
  onSelect: (id: string) => void
}) {
  const list = useRef<HTMLDivElement>(null)
  const active = useRef<HTMLLIElement>(null)

  useLayoutEffect(() => {
    const viewport = list.current?.querySelector('[data-slot="scroll-area-viewport"]')
    if (!viewport || !active.current) return

    const item = active.current
    const keepVisible = () => item.scrollIntoView({ block: "nearest", inline: "nearest" })
    keepVisible()

    const observer = new ResizeObserver(keepVisible)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [selected])

  return (
    <aside aria-label="Story selection" className="col-span-4 flex min-h-0 min-w-0 flex-col gap-4">
      <h2 className="text-xl font-semibold">More stories</h2>
      <ScrollArea ref={list} className="min-h-0 flex-1">
        <ul className="space-y-3 p-1 pr-3">
          {stories.map((story) => {
            const isSelected = story.id === selected

            return (
              <li key={story.id} ref={isSelected ? active : undefined}>
                <Item
                  variant="outline"
                  size="sm"
                  render={<button type="button" />}
                  aria-current={isSelected ? "true" : undefined}
                  onClick={() => onSelect(story.id)}
                  className={cn(
                    "cursor-pointer flex-nowrap bg-card text-left hover:bg-accent",
                    isSelected && "border-primary bg-secondary"
                  )}
                >
                  <Image src={story.cover} alt="" width={64} height={64} className="size-16 shrink-0 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1 space-y-1">
                    <span className={cn("block wrap-break-word font-semibold leading-tight", isSelected && "text-primary")}>
                      {story.title}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {story.genre} · {readingTime}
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
