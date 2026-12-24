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

## Cloud sync and accounts (Supabase)

1. Run `supabase/schema.sql` in the Supabase dashboard (SQL Editor).
2. In Supabase: Authentication → Sign In / Providers → enable **Anonymous sign-ins**. Keep **Email** enabled for magic links.
3. In Supabase: Authentication → URL Configuration → Redirect URLs, add `https://<your-site>/auth/callback` for every public address you use, for example the deployed site. The local dev preview is private to the Freebuff Browser panel, so use the public site for sign-in links and other devices.
4. Set these project secrets in Freebuff (Settings → Project settings → Secrets):
   - `NEXT_PUBLIC_SUPABASE_URL` — project URL, for example `https://xxxx.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — publishable key (`sb_publishable_...`)

Each browser starts as a private anonymous user. Row Level Security keeps each user's row private. In **Profile & settings → Account**, a guest enters an email and receives a magic link. The link uses Supabase's standard implicit flow, so it works in any browser or device. Each link works one time. Opening the link signs the user in. If the account has no cloud row yet, the current workspace is uploaded to it, so guest work moves to the account. To open the same workspace on a new device, enter the same email there and open the new link. Sign out returns the browser to a fresh guest workspace with sample data. Without the env vars, the workspace stays local-only.

## Public static build (Sites)

The app is fully client-side. For public hosting on Cloudflare Workers (Freebuff Sites):

```bash
STATIC_EXPORT=1 npm run build   # writes the static site to out/
```

`deploy.json` points Sites at the worker in `sites/worker.mjs` and the `out/` assets. The preview site is `https://bvault-8hwakh-preview.freebuff.site`. Add `https://bvault-8hwakh-preview.freebuff.site/auth/callback` to Supabase Redirect URLs. The site id is in `sites/site-id.txt`.

## Scripts

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build (Node server)
STATIC_EXPORT=1 npm run build  # static export to out/
npm run start     # serve the production build
npm run typecheck # TypeScript check
```

## Structure

```
app/                 App Router pages (including /auth/callback) and global styles
components/          Workspace shell, views, cards, previews, drawer, provider
lib/supabase.ts      Supabase client and sync labels
supabase/schema.sql  Table, Row Level Security policies and grants
lib/data.ts          Sample assets, projects, collections and defaults
lib/types.ts         Shared TypeScript types
```
