import { NextResponse } from "next/server"

import { getStoryById } from "@/lib/stories/queries"
import { currentUserId } from "@/lib/supabase/server"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await currentUserId()

    if (!userId) {
      return NextResponse.json(
        { error: "Please sign in to read stories." },
        { status: 401 }
      )
    }

    const { id } = await params

    const isValidId =
      /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)

    if (!isValidId) {
      return NextResponse.json(
        { error: "Invalid story ID." },
        { status: 400 }
      )
    }

    const story = await getStoryById(id)

    if (!story) {
      return NextResponse.json(
        { error: "Story not found." },
        { status: 404 }
      )
    }

    return NextResponse.json(story, {
      headers: {
        "Cache-Control": "private, no-store",
      },
    })
  } catch (error) {
    console.error("Story request failed:", error)

    return NextResponse.json(
      { error: "Could not load the story." },
      { status: 500 }
    )
  }
}
