import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { SyncStatus } from "./types";

const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const publishableKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

/**
 * Supabase expects the base project URL. Strip trailing slashes and any
 * `/rest/v1` suffix that the dashboard shows on the Data API page.
 */
export const supabaseUrl = rawUrl
  .replace(/\/+$/, "")
  .replace(/\/rest\/v1$/, "")
  .replace(/\/+$/, "");

export const isSupabaseConfigured = Boolean(supabaseUrl && publishableKey);

export const SYNC_LABEL: Record<SyncStatus, string> = {
  local: "Local only",
  connecting: "Connecting",
  synced: "Cloud synced",
  syncing: "Syncing",
  error: "Sync paused",
};

export const SYNC_NOTE: Record<SyncStatus, string> = {
  local: "Cloud sync is off. Changes stay in this browser.",
  connecting: "Linking this browser to your cloud workspace.",
  synced: "Saves, collections and profile are in your cloud workspace.",
  syncing: "Saving your latest changes to the cloud.",
  error: "Could not reach the cloud. Changes stay in this browser and sync later.",
};

/** Where Supabase sends the user after they open a magic-link email. */
export function getAuthCallbackUrl(): string {
  if (typeof window === "undefined") return "/auth/callback";
  return `${window.location.origin}/auth/callback`;
}

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(supabaseUrl, publishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        // Standard magic links: the email link carries the sign-in tokens in
        // its URL fragment, so it works in any browser or device. PKCE would
        // tie the link to the browser that asked for it.
        flowType: "implicit",
        // Reads the session tokens or one-time code that Supabase puts in the URL.
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}
