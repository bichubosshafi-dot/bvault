export type CategoryId = "overlays" | "sound-effects" | "luts" | "fonts" | "templates";

export type PreviewKind = "overlay" | "waveform" | "lut" | "font" | "template";

export interface Category {
  id: CategoryId;
  label: string;
  singular: string;
  description: string;
}

export interface Asset {
  id: string;
  name: string;
  category: CategoryId;
  creator: string;
  description: string;
  meta: string;
  tags: string[];
  palette: [string, string, string];
  previewKind: PreviewKind;
  variant: number;
  featured?: boolean;
}

export interface Project {
  id: string;
  title: string;
  client: string;
  type: string;
  status: "In progress" | "In review" | "Archived";
  progress: number;
  updated: string;
  description: string;
  assetIds: string[];
  palette: [string, string, string];
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  assetIds: string[];
  createdAt: number;
}

export interface Preferences {
  displayName: string;
  role: string;
  compactCards: boolean;
  reduceMotion: boolean;
}

export type SyncStatus = "local" | "connecting" | "synced" | "syncing" | "error";
