"use client"

import Image from "next/image"
import { useState } from "react"
import { BookOpen } from "lucide-react"

import { cn } from "@/lib/utils"

interface StoryCoverProps {
  src?: string | null
  className?: string
  sizes?: string
}

export function StoryCover({
  src,
  className,
  sizes = "100vw",
}: StoryCoverProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  const hasImage =
    src &&
    src !== failedSrc &&
    (
      src.startsWith("data:image/svg+xml;base64,") ||
      (src.startsWith("/") && !src.startsWith("//"))
    )

  return (
    <span
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-secondary",
        className
      )}
    >
      {hasImage ? (
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          unoptimized={src.startsWith("data:")}
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <BookOpen
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-1/3 text-primary"
        />
      )}
    </span>
  )
}
