# Storybook

A web application for generating, exploring, and reading children's stories.

## Tech Stack

- Next.js (App Router)
- React & TypeScript
- Tailwind CSS & shadcn/ui (Base UI, Maia)
- Supabase / PostgreSQL & Google OAuth
- Google Gemini API (`@google/genai`)
- Docker (optional)

## Features

- Google authentication via Supabase
- AI story & SVG cover generation with Gemini (15 genres, 1–5 selectable per story, 3/5/10 min lengths)
- Story exploration with search, genre filtering, split-view reader, and fullscreen dialog
- Personal library reusing the same reader experience
- Multiple light and dark themes (`Lavender`, `Forest`, `Blossom`, `Honey`, `Dark`, `Dark Forest`, `Dark Magic`)

## Project Structure

- `app/` — pages, layouts, and API routes (`/api/stories/generate`, `/api/stories/[id]`)
- `components/custom/` — application components (navbar, theme provider, explore/library reader, loading state)
- `components/ui/` — shadcn/ui components
- `lib/` — utilities, shared story types/genres/queries, and Supabase clients
- `supabase/` — SQL schema (`stories.sql`)
- `public/` — static assets

## Environment Setup

Use Node.js 20.9 or newer and npm for local development. Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

On Windows, use `Copy-Item .env.example .env.local` in PowerShell.

Required variables:

- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) — your Supabase public key
- `GEMINI_API_KEY` — your Google AI Studio API key (server-side only; never prefix with `NEXT_PUBLIC_`)

## Google Sign-in

Enable the Google provider in Supabase Auth. Register the callback URL shown by Supabase in your Google OAuth client. For local development, add  http://localhost:3000/auth/callback  to the allowed redirect URLs in Supabase Auth.

## Database Setup

Run `supabase/stories.sql` in your **Supabase Dashboard → SQL Editor** to create the `public.stories` table and Row Level Security policies.

## Getting Started (Local — no Docker required)

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

Run `npm run lint` to check the code or `npm run build` to create a production build. Use `npm start` to serve that build locally.

## Running with Docker (Optional)

Make sure Docker Desktop is running and no other process is using port `3000`:

```bash
docker compose --env-file .env.local up --build
```

Open http://localhost:3000. To stop the container:

```bash
docker compose down
```
