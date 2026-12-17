import type { ComponentProps } from "react"
import { Minimize2, X } from "lucide-react"

import { ExploreReader } from "@/components/custom/explore/explore-reader"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { readingTime, type ExploreStory } from "@/lib/stories/explore-mocks"

export function StoryDialog({
  story,
  open,
  desktop,
  onClose,
  finalFocus,
}: {
  story: ExploreStory
  open: boolean
  desktop: boolean
  onClose: () => void
  finalFocus: ComponentProps<typeof DialogContent>["finalFocus"]
}) {
  const label = desktop ? "Exit fullscreen" : "Close"

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose() }}>
      <DialogContent
        showCloseButton={false}
        finalFocus={finalFocus}
        className="inset-0 flex size-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none bg-background p-0 text-foreground sm:max-w-none data-open:animate-none data-closed:animate-none"
      >
        <div className="shrink-0 border-b px-6 py-4">
          <div className="mx-auto flex max-w-prose items-center justify-between gap-3">
            <div className="min-w-0">
              <DialogTitle className="text-2xl leading-tight font-bold">{story.title}</DialogTitle>
              <p className="text-sm text-muted-foreground">{story.genre} · {readingTime}</p>
            </div>
            <Tooltip>
              <TooltipTrigger
                aria-label={label}
                render={<DialogClose render={<Button variant="ghost" size="icon" />} />}
              >
                {desktop ? <Minimize2 aria-hidden="true" /> : <X aria-hidden="true" />}
              </TooltipTrigger>
              <TooltipContent side="bottom">{label}</TooltipContent>
            </Tooltip>
          </div>
        </div>
        {open && (
          <ScrollArea className="min-h-0 flex-1">
            <div className="px-6 py-6">
              <ExploreReader story={story} />
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  )
}
