import "server-only"

import { serverClient } from "@/lib/supabase/server"
import type {
  StoryCatalog,
  StoryDetails,
  StoryFilters,
} from "@/lib/stories/types"

const PAGE_SIZE = 12

const STORY_PREVIEW_FIELDS =
  "id, title, summary, genres, length_minutes, image_url, created_at"

export async function getStories(
  filters: StoryFilters = {},
  userId?: string
): Promise<StoryCatalog> {
  const supabase = await serverClient()

  const query = filters.query?.trim()
  const genre = filters.genre?.trim()
  const page =
    filters.page && Number.isSafeInteger(filters.page) && filters.page > 0
      ? filters.page
      : 1

  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let request = supabase
    .from("stories")
    .select(STORY_PREVIEW_FIELDS, { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })

  if (userId) {
    request = request.eq("user_id", userId)
  }

  if (query) {
    const escaped = query.replace(/[\\%_]/g, "\\$&")
    request = request.ilike("title", `%${escaped}%`)
  }

  if (genre) {
    request = request.contains("genres", [genre])
  }

  const { data, error, count } = await request.range(from, to)

  if (error) {
    console.error("Failed to load stories:", error)
    throw new Error("Could not load stories.")
  }

  const total = count ?? 0

  return {
    stories: data ?? [],
    total,
    page,
    pageCount: Math.ceil(total / PAGE_SIZE),
  }
}

export async function getUserStories(
  userId: string,
  filters: StoryFilters = {}
): Promise<StoryCatalog> {
  return getStories(filters, userId)
}

export async function getStoryById(
  id: string
): Promise<StoryDetails | null> {
  const supabase = await serverClient()

  const { data, error } = await supabase
    .from("stories")
    .select(`${STORY_PREVIEW_FIELDS}, content`)
    .eq("id", id)
    .maybeSingle()

  if (error) {
    console.error("Failed to load story:", error)
    throw new Error("Could not load the story.")
  }

  return data
}
