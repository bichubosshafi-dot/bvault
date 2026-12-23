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
- Profile and settings: local display name and role, compact cards, reduced motion and a local reset.
- All choices persist in `localStorage` for this browser only.

## Sample data notice

Every asset, project and collection is **illustrative sample content**. Nothing is licensed, real or downloadable. There is no login, no account and no backend.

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
lib/data.ts          Sample assets, projects, collections and defaults
lib/types.ts         Shared TypeScript types
```
