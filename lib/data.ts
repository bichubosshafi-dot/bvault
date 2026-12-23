import type { Asset, Category, Collection, Preferences, Project } from "./types";

export const CATEGORIES: Category[] = [
  {
    id: "overlays",
    label: "Overlays",
    singular: "Overlay",
    description: "Film grain, light leaks and texture layers for mood and finish.",
  },
  {
    id: "sound-effects",
    label: "Sound Effects",
    singular: "Sound effect",
    description: "Transitions, textures and tonal hits for edits with weight.",
  },
  {
    id: "luts",
    label: "LUTs",
    singular: "LUT",
    description: "Color grades that set a mood without flattening the image.",
  },
  {
    id: "fonts",
    label: "Fonts",
    singular: "Font",
    description: "Typefaces for titles, captions and editorial layouts.",
  },
  {
    id: "templates",
    label: "Templates",
    singular: "Template",
    description: "Title cards, lower thirds and layout systems ready to adapt.",
  },
];

const CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id));

export function isCategoryId(value: string | null): value is Category["id"] {
  return value !== null && CATEGORY_IDS.has(value as Category["id"]);
}

export function getCategory(id: Category["id"]): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export const ASSETS: Asset[] = [
  {
    id: "ovl-01",
    name: "Ember Grain 35mm",
    category: "overlays",
    creator: "Studio Sample",
    description:
      "Warm, coarse film grain with soft halation. Designed to sit over dark footage at low opacity.",
    meta: "4K · 30 fps · 8 variations",
    tags: ["grain", "film", "warm"],
    palette: ["#1b120c", "#c9773a", "#f4c27a"],
    previewKind: "overlay",
    variant: 0,
    featured: true,
  },
  {
    id: "ovl-02",
    name: "Dust & Halation",
    category: "overlays",
    creator: "Mira Okafor (sample)",
    description:
      "Floating dust particles and a soft edge bloom. Good for title sequences and stills.",
    meta: "4K · ProRes-style · 6 variations",
    tags: ["dust", "bloom", "texture"],
    palette: ["#10110f", "#8a8f7a", "#e8e2c8"],
    previewKind: "overlay",
    variant: 1,
  },
  {
    id: "ovl-03",
    name: "Night Window Reflections",
    category: "overlays",
    creator: "Studio Sample",
    description:
      "Cool glass reflections and faint city streaks for night exteriors and studio interviews.",
    meta: "4K · 24 fps · 5 variations",
    tags: ["reflection", "night", "cool"],
    palette: ["#07110f", "#2f6f6a", "#9be3d2"],
    previewKind: "overlay",
    variant: 2,
  },
  {
    id: "ovl-04",
    name: "Paper Scan Texture",
    category: "overlays",
    creator: "Atelier Nord (sample)",
    description:
      "Scanned paper fibers and light folds. Adds an analog, printed feel to graphics.",
    meta: "6K · Still · 10 variations",
    tags: ["paper", "analog", "print"],
    palette: ["#1a1712", "#b9a37e", "#efe4cf"],
    previewKind: "overlay",
    variant: 3,
  },
  {
    id: "snd-01",
    name: "Sub Pulse — Deep Hit",
    category: "sound-effects",
    creator: "Studio Sample",
    description:
      "A low, rounded impact for logo reveals and section changes. Leaves room for dialogue.",
    meta: "WAV · 48 kHz · 6 hits",
    tags: ["impact", "bass", "logo"],
    palette: ["#0a0f0a", "#4d7a2e", "#c6f24e"],
    previewKind: "waveform",
    variant: 0,
    featured: true,
  },
  {
    id: "snd-02",
    name: "Tape Rewind Transitions",
    category: "sound-effects",
    creator: "Jules Vermeer (sample)",
    description:
      "Short tape stops and rewinds for jump cuts, behind-the-scenes edits and reels.",
    meta: "WAV · 48 kHz · 9 transitions",
    tags: ["tape", "transition", "retro"],
    palette: ["#0d0b12", "#6d5ab5", "#d9c7ff"],
    previewKind: "waveform",
    variant: 1,
  },
  {
    id: "snd-03",
    name: "Room Tone Library",
    category: "sound-effects",
    creator: "Studio Sample",
    description:
      "Quiet rooms, studios and soft outdoor beds. Use them to smooth edits in dialogue.",
    meta: "WAV · 48 kHz · 12 loops",
    tags: ["room tone", "dialogue", "bed"],
    palette: ["#0b1013", "#3d6a80", "#bfe3f2"],
    previewKind: "waveform",
    variant: 2,
  },
  {
    id: "snd-04",
    name: "Analog UI Clicks",
    category: "sound-effects",
    creator: "Noor Haddad (sample)",
    description:
      "Tactile switches, relays and soft clicks for product demos and motion graphics.",
    meta: "WAV · 48 kHz · 18 one-shots",
    tags: ["ui", "click", "product"],
    palette: ["#120f0b", "#8b6b3e", "#f0d8b0"],
    previewKind: "waveform",
    variant: 3,
  },
  {
    id: "lut-01",
    name: "Obsidian Night",
    category: "luts",
    creator: "Studio Sample",
    description:
      "Deep, neutral blacks with protected skin tones. Built for low-light footage and neon.",
    meta: ".cube · Rec.709 · 2 looks",
    tags: ["night", "contrast", "neon"],
    palette: ["#050706", "#1e4b4a", "#9ff0c8"],
    previewKind: "lut",
    variant: 0,
    featured: true,
  },
  {
    id: "lut-02",
    name: "Late Summer 79",
    category: "luts",
    creator: "Mira Okafor (sample)",
    description:
      "Golden highlights and gentle teal shadows. A nostalgic grade for travel and documentary.",
    meta: ".cube · Rec.709 · 2 looks",
    tags: ["warm", "nostalgia", "travel"],
    palette: ["#1a1008", "#c26b2e", "#ffe0a3"],
    previewKind: "lut",
    variant: 1,
  },
  {
    id: "lut-03",
    name: "Studio Neutral",
    category: "luts",
    creator: "Atelier Nord (sample)",
    description:
      "A clean correction grade with honest color. A calm starting point for interviews.",
    meta: ".cube · Log & Rec.709 · 3 looks",
    tags: ["neutral", "interview", "clean"],
    palette: ["#121312", "#8a8a84", "#f1efe6"],
    previewKind: "lut",
    variant: 2,
  },
  {
    id: "lut-04",
    name: "Cobalt Editorial",
    category: "luts",
    creator: "Studio Sample",
    description:
      "Cool, restrained blues with crisp highlights. Pairs with typographic title work.",
    meta: ".cube · Rec.709 · 2 looks",
    tags: ["blue", "editorial", "cool"],
    palette: ["#060b16", "#22508f", "#bcd9ff"],
    previewKind: "lut",
    variant: 3,
  },
  {
    id: "fnt-01",
    name: "Nocturne Display",
    category: "fonts",
    creator: "Atelier Nord (sample)",
    description:
      "A high-contrast serif for large titles. Tight spacing, fine hairlines, strong presence.",
    meta: "Display · 6 weights · Variable",
    tags: ["serif", "display", "titles"],
    palette: ["#111210", "#d9d6cc", "#c6f24e"],
    previewKind: "font",
    variant: 0,
    featured: true,
  },
  {
    id: "fnt-02",
    name: "Grotesk Mono",
    category: "fonts",
    creator: "Studio Sample",
    description:
      "A neutral monospaced grotesk for labels, timecodes and technical captions.",
    meta: "Mono · 4 weights · Static",
    tags: ["mono", "labels", "technical"],
    palette: ["#0c0d0c", "#9da39a", "#e9ebe4"],
    previewKind: "font",
    variant: 1,
  },
  {
    id: "fnt-03",
    name: "Harbor Sans",
    category: "fonts",
    creator: "Jules Vermeer (sample)",
    description:
      "A friendly, slightly condensed sans for subtitles and long-form editorial layouts.",
    meta: "Text · 8 weights · Variable",
    tags: ["sans", "subtitles", "editorial"],
    palette: ["#0d1110", "#6f9b8f", "#e6f2ee"],
    previewKind: "font",
    variant: 2,
  },
  {
    id: "tpl-01",
    name: "Editorial Title Card",
    category: "templates",
    creator: "Studio Sample",
    description:
      "A full-frame title layout with an eyebrow, serif headline and credit line. Portrait and landscape.",
    meta: "16:9 & 9:16 · 4 layouts",
    tags: ["title", "opener", "editorial"],
    palette: ["#0a0b0a", "#c6f24e", "#f0f1ea"],
    previewKind: "template",
    variant: 0,
    featured: true,
  },
  {
    id: "tpl-02",
    name: "Minimal Lower Thirds",
    category: "templates",
    creator: "Atelier Nord (sample)",
    description:
      "Restrained name and role bars for interviews and podcast video. One accent, no clutter.",
    meta: "16:9 · 6 layouts",
    tags: ["lower third", "interview", "minimal"],
    palette: ["#0b0c0c", "#e7e8e2", "#c6f24e"],
    previewKind: "template",
    variant: 1,
  },
  {
    id: "tpl-03",
    name: "Podcast Cover System",
    category: "templates",
    creator: "Noor Haddad (sample)",
    description:
      "Cover art and audiogram frames that share one typographic grid. Square and portrait.",
    meta: "1:1 & 9:16 · 5 layouts",
    tags: ["podcast", "cover", "audio"],
    palette: ["#120d1a", "#8a63d2", "#f0e9ff"],
    previewKind: "template",
    variant: 2,
  },
  {
    id: "tpl-04",
    name: "Chapter Divider Set",
    category: "templates",
    creator: "Studio Sample",
    description:
      "Numbered dividers and simple motion beats to give long videos a clear rhythm.",
    meta: "16:9 · 8 layouts",
    tags: ["chapters", "motion", "youtube"],
    palette: ["#0d0f10", "#5f8ea6", "#e2f0f6"],
    previewKind: "template",
    variant: 3,
  },
];

export const SAMPLE_PROJECTS: Project[] = [
  {
    id: "prj-01",
    title: "Field Notes — Episode 04",
    client: "Personal series",
    type: "Documentary series",
    status: "In progress",
    progress: 62,
    updated: "Today",
    description:
      "A 14-minute night-city episode. Needs a darker grade, a serif title card and quiet room tone.",
    assetIds: ["lut-01", "tpl-01", "snd-03", "ovl-03"],
    palette: ["#0a1512", "#3f7a66", "#c6f24e"],
  },
  {
    id: "prj-02",
    title: "Atelier Nord — Studio Reel",
    client: "Atelier Nord (sample client)",
    type: "Brand film",
    status: "In review",
    progress: 88,
    updated: "Yesterday",
    description:
      "A 90-second studio reel. The cut is locked. The team is testing type and transition sound.",
    assetIds: ["ovl-04", "fnt-01", "snd-01", "tpl-02"],
    palette: ["#12100c", "#b09564", "#f1e6cf"],
  },
  {
    id: "prj-03",
    title: "The Long Take Podcast",
    client: "Independent",
    type: "Podcast + video",
    status: "In progress",
    progress: 35,
    updated: "3 days ago",
    description:
      "Weekly interview show. Building a reusable cover system, lower thirds and a soft tape transition.",
    assetIds: ["tpl-03", "snd-02", "fnt-03", "lut-03"],
    palette: ["#110d18", "#7f63b8", "#e9defc"],
  },
  {
    id: "prj-04",
    title: "Summer in Lisbon",
    client: "Personal archive",
    type: "Travel short",
    status: "Archived",
    progress: 100,
    updated: "Nov 12",
    description:
      "A finished travel short. The warm grade and grain overlay are kept here for the next cut.",
    assetIds: ["lut-02", "ovl-01", "fnt-02"],
    palette: ["#1a1008", "#c26b2e", "#ffe0a3"],
  },
];

export const DEFAULT_SAVED_IDS = ["lut-01", "fnt-01", "snd-02", "tpl-01"];

export const DEFAULT_COLLECTIONS: Collection[] = [
  {
    id: "col-night",
    name: "Night City — Episode 04",
    description: "Grade, titles and texture for the current documentary episode.",
    assetIds: ["lut-01", "tpl-01", "ovl-03"],
    createdAt: 1,
  },
  {
    id: "col-podcast",
    name: "Podcast Launch Kit",
    description: "Reusable pieces for the interview show and its social cutdowns.",
    assetIds: ["tpl-03", "snd-02", "fnt-03"],
    createdAt: 2,
  },
  {
    id: "col-reel",
    name: "Client — Atelier Nord",
    description: "Type, transitions and paper texture for the studio reel.",
    assetIds: ["ovl-04", "fnt-01", "snd-01"],
    createdAt: 3,
  },
];

export const DEFAULT_PREFERENCES: Preferences = {
  displayName: "Alex Rivera",
  role: "Independent creator",
  compactCards: false,
  reduceMotion: false,
};

export const ASSET_MAP: Record<string, Asset> = Object.fromEntries(
  ASSETS.map((asset) => [asset.id, asset]),
);

export function getAssetsByIds(ids: string[]): Asset[] {
  return ids.map((id) => ASSET_MAP[id]).filter((asset): asset is Asset => Boolean(asset));
}

export function countByCategory(): Record<Category["id"], number> {
  const counts: Record<Category["id"], number> = {
    overlays: 0,
    "sound-effects": 0,
    luts: 0,
    fonts: 0,
    templates: 0,
  };
  for (const asset of ASSETS) counts[asset.category] += 1;
  return counts;
}
