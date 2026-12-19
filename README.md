# Storybook

Storybook is a children's story app in development. Google sign-in and sign-out work through Supabase Auth. Signed-in users can open the generation, exploration, library and story detail pages. These pages currently contain placeholders.

## Run locally

You'll need Node.js 20.9 or newer, npm and a Supabase project.

1. Install the dependencies with `npm ci`.
2. Copy [.env.example](.env.example) to `.env.local`. On Windows, run `Copy-Item .env.example .env.local` in PowerShell.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to your project's URL and public publishable key.
4. In Supabase Auth, configure the Google provider and add `http://localhost:3000/auth/callback` to the allowed redirect URLs. In your Google OAuth client, register the callback URL shown by Supabase.
5. Run `npm run dev`, open [localhost:3000](http://localhost:3000) and sign in with Google.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Check the code with ESLint |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build locally |

## Where to find things

The app uses Next.js App Router, React, TypeScript, Tailwind CSS and shadcn/ui with Base UI and the Maia style.

- [app/(auth)](app/%28auth%29) contains the login page and OAuth callback.
- [app/(app)](app/%28app%29) contains the protected pages and their layouts.
- [components/custom](components/custom) contains app-specific components, including the login form. [components/ui](components/ui) contains the shared UI primitives.
- [lib/supabase](lib/supabase) contains the browser and server clients and their configuration.
