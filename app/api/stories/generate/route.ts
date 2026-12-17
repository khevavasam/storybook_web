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
  required: ["title", "summary", "moral", "pages"],
}

function targetPageCount(lengthMinutes: number): number {
  if (lengthMinutes <= 3) return 4
  if (lengthMinutes <= 5) return 6
  return 9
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

    const storyContent = JSON.parse(response.text) as GeneratedStoryContent

    let imageUrl: string | null = null

    try {
      const svgRes = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: `Create a very simple, cute, colorful children's storybook illustration as a valid SVG (viewBox="0 0 400 300") for a story titled "${storyContent.title}". Use flat rounded vector shapes, a soft sky or cozy background, and friendly storybook colors. Do not include any text or letters inside the SVG. Return ONLY raw <svg>...</svg> markup with no markdown fences.`,
      })

      const raw = svgRes.text?.trim() ?? ""
      const match = raw.match(/<svg[\s\S]*<\/svg>/i)
      if (match) {
        const base64 = Buffer.from(match[0], "utf-8").toString("base64")
        imageUrl = `data:image/svg+xml;base64,${base64}`
      }
    } catch (err) {
      console.error("SVG generation failed:", err)
    }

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
