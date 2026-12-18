import { GoogleGenAI, Type } from "@google/genai"
import { NextResponse } from "next/server"
import type { GeneratedStoryContent } from "@/lib/stories/types"
import { serverClient } from "@/lib/supabase/server"

const SYSTEM_RULES = `
You are a warm, creative children's storybook author.
Always follow these rules, no matter what the user writes:
- Keep every story 100% child-friendly (no violence, horror, profanity, or adult themes).
- If the prompt is inappropriate or off-topic, gently turn it into a wholesome kids' story.
- Use simple, vivid language great for reading aloud.
- Never mention that you are an AI.
`

const storySchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    summary: { type: Type.STRING },
    moral: { type: Type.STRING },
    coverSvg: { type: Type.STRING },
    pages: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          pageNumber: { type: Type.NUMBER },
          heading: { type: Type.STRING },
          text: { type: Type.STRING },
          illustrationPrompt: { type: Type.STRING },
        },
        required: ["pageNumber", "heading", "text", "illustrationPrompt"],
      },
    },
  },
  required: ["title", "summary", "moral", "coverSvg", "pages"],
}

type GeminiStoryResponse = GeneratedStoryContent & {
  coverSvg?: string
}

function targetPageCount(lengthMinutes: number): number {
  if (lengthMinutes <= 3) return 4
  if (lengthMinutes <= 5) return 6
  return 9
}

function buildFallbackCoverSvg(genres: string[]): string {
  const isNight = genres.some((g) =>
    ["Bedtime", "Space", "Mystery", "Sci-Fi", "Magic"].includes(g)
  )
  const skyTop = isNight ? "#1e1b4b" : "#bae6fd"
  const skyBottom = isNight ? "#312e81" : "#fef3c7"
  const hillBack = isNight ? "#3730a3" : "#86efac"
  const hillFront = isNight ? "#1e293b" : "#4ade80"
  const celestial = isNight ? "#fde68a" : "#facc15"

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${skyTop}" />
      <stop offset="100%" stop-color="${skyBottom}" />
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#sky)" />
  <circle cx="310" cy="72" r="32" fill="${celestial}" />
  <circle cx="84" cy="54" r="4" fill="#ffffff" opacity="0.85" />
  <circle cx="156" cy="40" r="3" fill="#ffffff" opacity="0.7" />
  <circle cx="228" cy="64" r="3.5" fill="#ffffff" opacity="0.8" />
  <path d="M0 220 Q110 165 230 215 T400 205 L400 300 L0 300 Z" fill="${hillBack}" />
  <path d="M0 245 Q140 195 270 240 T400 235 L400 300 L0 300 Z" fill="${hillFront}" />
</svg>`
}

function toSvgDataUrl(rawSvg: string | undefined, genres: string[]): string {
  const match = rawSvg?.trim().match(/<svg[\s\S]*?<\/svg>/i)
  let svg = match ? match[0] : buildFallbackCoverSvg(genres)

  // Strip any script tags for safety when rendering via data URL
  svg = svg.replace(/<script[\s\S]*?<\/script>/gi, "")

  // Browsers require xmlns on <svg> to render data:image/svg+xml inside <img>
  if (!/\bxmlns\s*=/.test(svg)) {
    svg = svg.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"')
  }
  if (!/\bviewBox\s*=/.test(svg)) {
    svg = svg.replace(/<svg\b/i, '<svg viewBox="0 0 400 300"')
  }

  const base64 = Buffer.from(svg, "utf-8").toString("base64")
  return `data:image/svg+xml;base64,${base64}`
}

export async function POST(request: Request) {
  try {
    const supabase = await serverClient(true)
    const { data: claimsData, error: authError } = await supabase.auth.getClaims()
    const userId = authError ? null : claimsData?.claims?.sub ?? null

    if (!userId) {
      return NextResponse.json(
        { error: "Please sign in to generate a story." },
        { status: 401 }
      )
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not set in .env.local. Add it and restart the dev server.",
        },
        { status: 500 }
      )
    }

    const body = (await request.json()) as {
      prompt?: unknown
      genres?: unknown
      lengthMinutes?: unknown
    }

    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : ""
    if (!prompt) {
      return NextResponse.json(
        { error: "Please enter a story idea before generating." },
        { status: 400 }
      )
    }

    const genres = Array.isArray(body.genres)
      ? body.genres.filter((g): g is string => typeof g === "string" && g.trim().length > 0)
      : []
    const lengthMinutes =
      typeof body.lengthMinutes === "number" && Number.isFinite(body.lengthMinutes)
        ? body.lengthMinutes
        : 3
    const pagesCount = targetPageCount(lengthMinutes)

    const ai = new GoogleGenAI({ apiKey })
    const genreLabel = genres.length > 0 ? genres.join(", ") : "Fantasy"

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        `Write an imaginative, warm, age-appropriate children's storybook.`,
        `Story idea: ${prompt}`,
        `Genres: ${genreLabel}`,
        `Target reading time: ~${lengthMinutes} minutes (${pagesCount} pages).`,
        `Requirements:`,
        `- Create exactly ${pagesCount} pages numbered 1 through ${pagesCount}.`,
        `- Each page should have a short evocative heading, 2 to 4 engaging sentences for children, and a vivid illustrationPrompt describing the scene.`,
        `- Include a concise 1-sentence summary and a gentle 1-sentence moral.`,
        `- For coverSvg, return a cute, colorful children's storybook cover illustration as valid raw <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">...</svg> markup using flat rounded vector shapes and cozy colors, with no <text> elements, no external URLs, and no markdown fences.`,
      ].join("\n"),
      config: {
        systemInstruction: SYSTEM_RULES,
        responseMimeType: "application/json",
        responseSchema: storySchema,
      },
    })

    if (!response.text) {
      return NextResponse.json(
        { error: "Gemini returned an empty response. Please try again." },
        { status: 502 }
      )
    }

    const parsed = JSON.parse(response.text) as GeminiStoryResponse
    const { coverSvg, ...storyContent } = parsed
    const imageUrl = toSvgDataUrl(coverSvg, genres)

    const { data, error: dbError } = await supabase
      .from("stories")
      .insert({
        user_id: userId,
        title: storyContent.title,
        summary: storyContent.summary,
        prompt,
        genres,
        length_minutes: lengthMinutes,
        content: storyContent,
        image_url: imageUrl,
      })
      .select("id")
      .single()

    if (dbError) {
      console.error("Supabase insert error:", dbError)
      const isMissingTable =
        dbError.code === "PGRST205" ||
        dbError.message.toLowerCase().includes("stories")
      return NextResponse.json(
        {
          error: isMissingTable
            ? "Database table 'stories' not found. Run supabase/stories.sql in your Supabase SQL Editor first."
            : `Failed to save story: ${dbError.message}`,
        },
        { status: 500 }
      )
    }

    return NextResponse.json({ id: data.id }, { status: 201 })
  } catch (err) {
    console.error("Story generation failed:", err)
    const message =
      err instanceof Error ? err.message : "Unexpected error generating story."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
