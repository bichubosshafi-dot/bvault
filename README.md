# BVAULT — The Creator's Workspace

First working milestone: an interactive creator workspace with a dark, editorial **Obsidian Studio** look.

Built with Next.js App Router, React, TypeScript, responsive CSS and Lucide icons.

## What is included

- Responsive sidebar on desktop and a five-tab mobile navigation.
- BVAULT branding and a creator workspace header.
- Searchable asset library with category filters (Overlays, Sound Effects, LUTs, Fonts, Templates), saved-only filter and sorting.
- Asset cards with illustrative CSS previews, save buttons and a detail sheet with collection pickers.
- Projects section with status filters and expandable linked assets.
- Collections: select, create, delete, and add or remove assets.
- Saved assets view.
- Profile and settings: display name and role, compact cards, reduced motion and a workspace reset.
- Choices persist in `localStorage` for this browser.
- Optional cloud sync: saves, collections and profile are stored in Supabase when the two env vars below are set.

## Sample data notice

Every asset, project and collection is **illustrative sample content**. Nothing is licensed, real or downloadable.

## Cloud sync (Supabase)

1. Run `supabase/schema.sql` in the Supabase dashboard (SQL Editor).
2. In Supabase: Authentication → Sign In / Providers → enable **Anonymous sign-ins**.
3. Set these project secrets in Freebuff (Settings → Project settings → Secrets):
   - `NEXT_PUBLIC_SUPABASE_URL` — project URL, for example `https://xxxx.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — publishable key (`sb_publishable_...`)

Each browser gets a private anonymous user. Row Level Security keeps each user's row private. Without the env vars, the workspace stays local-only.

## Scripts

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build
npm run start     # serve the production build
npm run typecheck # TypeScript check
```

## Structure

```
app/                 App Router pages and global styles
components/          Workspace shell, views, cards, previews, drawer, provider
lib/supabase.ts      Supabase client and sync labels
supabase/schema.sql  Table, Row Level Security policies and grants
lib/data.ts          Sample assets, projects, collections and defaults
lib/types.ts         Shared TypeScript types
```
