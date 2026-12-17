import type { ReactNode, RefObject } from "react"
import { Minimize2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { StoryPreview } from "@/lib/stories/types"

interface StoryDialogProps {
  story: StoryPreview
  desktop: boolean
  onClose: () => void
  returnFocus: RefObject<HTMLButtonElement | null>
  children: ReactNode
}

export function StoryDialog({
  story,
  desktop,
  onClose,
  returnFocus,
  children,
}: StoryDialogProps) {
  const Icon = desktop ? Minimize2 : X
  const label = desktop ? "Exit fullscreen" : "Close"

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        showCloseButton={false}
        finalFocus={() => returnFocus.current ?? false}
        aria-describedby={undefined}
        className="flex h-dvh w-full max-w-none flex-col overflow-hidden rounded-none bg-background sm:max-w-none"
      >
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <DialogTitle className="text-2xl font-bold tracking-tight">
              {story.title}
            </DialogTitle>

            <p className="text-sm text-muted-foreground">
              {story.genres.length > 0 && (
                <>{story.genres.join(", ")} · </>
              )}

              {story.length_minutes} min read
            </p>
          </div>

          <Tooltip>
            <TooltipTrigger
              render={
                <DialogClose
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={label}
                    />
                  }
                />
              }
            >
              <Icon />
            </TooltipTrigger>

            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          <div className="mx-auto max-w-3xl px-2 pb-8">
            {children}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
