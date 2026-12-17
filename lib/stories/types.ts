export interface StoryPage {
  pageNumber: number
  heading: string
  text: string
  illustrationPrompt: string
}

export interface GeneratedStoryContent {
  title: string
  summary: string
  moral: string
  pages: StoryPage[]
}

export interface StoryRecord {
  id: string
  user_id: string
  title: string
  summary: string
  prompt: string
  genres: string[]
  length_minutes: number
  content: GeneratedStoryContent
  image_url?: string | null
  created_at: string
}