"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_COLLECTIONS,
  DEFAULT_PREFERENCES,
  DEFAULT_SAVED_IDS,
  ASSET_MAP,
} from "@/lib/data";
import type { Collection, Preferences, SyncStatus } from "@/lib/types";
import { getSupabaseClient } from "@/lib/supabase";
import { AssetDrawer } from "./asset-drawer";

const STORAGE_KEY = "bvault.workspace.v1";
const SYNC_DELAY_MS = 500;

interface Toast {
  id: number;
  message: string;
}

interface WorkspaceContextValue {
  hydrated: boolean;
  syncStatus: SyncStatus;
  savedIds: string[];
  collections: Collection[];
  preferences: Preferences;
  activeAssetId: string | null;
  isSaved: (assetId: string) => boolean;
  toggleSave: (assetId: string) => void;
  createCollection: (name: string) => string | null;
  deleteCollection: (collectionId: string) => void;
  toggleInCollection: (assetId: string, collectionId: string) => void;
  updatePreferences: (patch: Partial<Preferences>) => void;
  resetWorkspace: () => void;
  openAsset: (assetId: string) => void;
  closeAsset: () => void;
  notify: (message: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

interface StoredState {
  savedIds: string[];
  collections: Collection[];
  preferences: Preferences;
}

const LOCAL_DEFAULTS: StoredState = {
  savedIds: DEFAULT_SAVED_IDS,
  collections: DEFAULT_COLLECTIONS,
  preferences: DEFAULT_PREFERENCES,
};

function normalizeSavedIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (id): id is string => typeof id === "string" && Boolean(ASSET_MAP[id]),
  );
}

function normalizeCollections(value: unknown): Collection[] {
  if (!Array.isArray(value)) return [];
  const result: Collection[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const c = item as Partial<Collection>;
    if (typeof c.id !== "string" || typeof c.name !== "string") continue;
    result.push({
      id: c.id,
      name: c.name,
      description: typeof c.description === "string" ? c.description : "",
      assetIds: normalizeSavedIds(c.assetIds),
      createdAt: typeof c.createdAt === "number" ? c.createdAt : Date.now(),
    });
  }
  return result;
}

function normalizePreferences(value: unknown): Preferences {
  const patch =
    value && typeof value === "object" ? (value as Partial<Preferences>) : {};
  return {
    displayName:
      typeof patch.displayName === "string" && patch.displayName.trim()
        ? patch.displayName
        : DEFAULT_PREFERENCES.displayName,
    role:
      typeof patch.role === "string" && patch.role.trim()
        ? patch.role
        : DEFAULT_PREFERENCES.role,
    compactCards: Boolean(patch.compactCards),
    reduceMotion: Boolean(patch.reduceMotion),
  };
}

/** Read a state object from local storage or a Supabase row. */
function normalizeState(value: unknown): StoredState | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Record<string, unknown>;
  const saved = source.savedIds ?? source.saved_ids;
  const collections = source.collections;
  const preferences = source.preferences ?? source.prefs;
  if (!Array.isArray(saved) || !Array.isArray(collections)) return null;
  return {
    savedIds: normalizeSavedIds(saved),
    collections: normalizeCollections(collections),
    preferences: normalizePreferences(preferences),
  };
}

function serializeState(state: StoredState): string {
  return JSON.stringify({
    savedIds: state.savedIds,
    collections: state.collections,
    preferences: state.preferences,
  });
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const [savedIds, setSavedIds] = useState<string[]>(DEFAULT_SAVED_IDS);
  const [collections, setCollections] = useState<Collection[]>(DEFAULT_COLLECTIONS);
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [activeAssetId, setActiveAssetId] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cloud sync bookkeeping.
  const localStateRef = useRef<StoredState>(LOCAL_DEFAULTS);
  const remoteReadyRef = useRef(false);
  const lastSyncedRef = useRef("");
  const cloudUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = normalizeState(JSON.parse(raw));
        if (parsed) {
          setSavedIds(parsed.savedIds);
          setCollections(parsed.collections);
          setPreferences(parsed.preferences);
        }
      }
    } catch {
      // Ignore unreadable local data and keep the defaults.
    }
    setHydrated(true);
  }, []);

  // Persist every change to local storage. This is the offline copy.
  useEffect(() => {
    if (!hydrated) return;
    localStateRef.current = { savedIds, collections, preferences };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(localStateRef.current));
    } catch {
      // Local storage can be full or blocked. The workspace still works in memory.
    }
  }, [hydrated, savedIds, collections, preferences]);

  // Link this browser to a private anonymous Supabase user, then load the cloud copy.
  useEffect(() => {
    if (!hydrated) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    let cancelled = false;

    async function connect() {
      if (!supabase) return;
      setSyncStatus("connecting");
      try {
        let { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (cancelled) return;
        if (sessionError) {
          setSyncStatus("error");
          return;
        }
        if (!sessionData.session) {
          const { data, error } = await supabase.auth.signInAnonymously();
          if (cancelled) return;
          if (error || !data.session) {
            setSyncStatus("error");
            return;
          }
          sessionData = { session: data.session };
        }

        const userId = sessionData.session.user.id;
        cloudUserIdRef.current = userId;

        const { data: row, error: loadError } = await supabase
          .from("workspace_state")
          .select("saved_ids, collections, preferences")
          .eq("user_id", userId)
          .maybeSingle();
        if (cancelled) return;
        if (loadError) {
          setSyncStatus("error");
          return;
        }

        if (row) {
          const remote = normalizeState(row);
          const next = remote ?? LOCAL_DEFAULTS;
          lastSyncedRef.current = serializeState(next);
          setSavedIds(next.savedIds);
          setCollections(next.collections);
          setPreferences(next.preferences);
          remoteReadyRef.current = true;
          setSyncStatus("synced");
          return;
        }

        // No cloud copy yet. Upload what this browser has now.
        const local = localStateRef.current;
        const { error: createError } = await supabase.from("workspace_state").upsert(
          {
            user_id: userId,
            saved_ids: local.savedIds,
            collections: local.collections,
            preferences: local.preferences,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id", ignoreDuplicates: true },
        );
        if (cancelled) return;
        if (createError) {
          setSyncStatus("error");
          return;
        }
        lastSyncedRef.current = serializeState(local);
        remoteReadyRef.current = true;
        setSyncStatus("synced");
      } catch {
        if (!cancelled) setSyncStatus("error");
      }
    }

    void connect();
    return () => {
      cancelled = true;
    };
  }, [hydrated]);

  // Push changes to the cloud after the first cloud copy is in place.
  useEffect(() => {
    if (!hydrated || !remoteReadyRef.current) return;
    const supabase = getSupabaseClient();
    const userId = cloudUserIdRef.current;
    if (!supabase || !userId) return;

    const state: StoredState = { savedIds, collections, preferences };
    const snapshot = serializeState(state);
    if (snapshot === lastSyncedRef.current) return;

    setSyncStatus("syncing");
    const timer = setTimeout(async () => {
      const { error } = await supabase.from("workspace_state").upsert(
        {
          user_id: userId,
          saved_ids: state.savedIds,
          collections: state.collections,
          preferences: state.preferences,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );
      if (error) {
        setSyncStatus("error");
        return;
      }
      lastSyncedRef.current = snapshot;
      setSyncStatus("synced");
    }, SYNC_DELAY_MS);

    return () => clearTimeout(timer);
  }, [hydrated, savedIds, collections, preferences]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const notify = useCallback((message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message });
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const toggleSave = useCallback(
    (assetId: string) => {
      const asset = ASSET_MAP[assetId];
      if (!asset) return;
      setSavedIds((current) => {
        const exists = current.includes(assetId);
        notify(exists ? `Removed “${asset.name}” from saved` : `Saved “${asset.name}”`);
        return exists ? current.filter((id) => id !== assetId) : [assetId, ...current];
      });
    },
    [notify],
  );

  const createCollection = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const id = `col-${Date.now().toString(36)}`;
      setCollections((current) => [
        { id, name: trimmed, description: "", assetIds: [], createdAt: Date.now() },
        ...current,
      ]);
      notify(`Created collection “${trimmed}”`);
      return id;
    },
    [notify],
  );

  const deleteCollection = useCallback(
    (collectionId: string) => {
      setCollections((current) => {
        const target = current.find((c) => c.id === collectionId);
        if (target) notify(`Deleted collection “${target.name}”`);
        return current.filter((c) => c.id !== collectionId);
      });
    },
    [notify],
  );

  const toggleInCollection = useCallback(
    (assetId: string, collectionId: string) => {
      const asset = ASSET_MAP[assetId];
      if (!asset) return;
      setCollections((current) =>
        current.map((collection) => {
          if (collection.id !== collectionId) return collection;
          const has = collection.assetIds.includes(assetId);
          notify(
            has
              ? `Removed “${asset.name}” from ${collection.name}`
              : `Added “${asset.name}” to ${collection.name}`,
          );
          return {
            ...collection,
            assetIds: has
              ? collection.assetIds.filter((id) => id !== assetId)
              : [...collection.assetIds, assetId],
          };
        }),
      );
    },
    [notify],
  );

  const updatePreferences = useCallback((patch: Partial<Preferences>) => {
    setPreferences((current) => ({ ...current, ...patch }));
  }, []);

  const resetWorkspace = useCallback(() => {
    setSavedIds(DEFAULT_SAVED_IDS);
    setCollections(DEFAULT_COLLECTIONS);
    setPreferences(DEFAULT_PREFERENCES);
    notify("Workspace reset to sample data");
  }, [notify]);

  const openAsset = useCallback((assetId: string) => {
    if (ASSET_MAP[assetId]) setActiveAssetId(assetId);
  }, []);

  const closeAsset = useCallback(() => setActiveAssetId(null), []);

  const isSaved = useCallback((assetId: string) => savedIds.includes(assetId), [savedIds]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      hydrated,
      syncStatus,
      savedIds,
      collections,
      preferences,
      activeAssetId,
      isSaved,
      toggleSave,
      createCollection,
      deleteCollection,
      toggleInCollection,
      updatePreferences,
      resetWorkspace,
      openAsset,
      closeAsset,
      notify,
    }),
    [
      hydrated,
      syncStatus,
      savedIds,
      collections,
      preferences,
      activeAssetId,
      isSaved,
      toggleSave,
      createCollection,
      deleteCollection,
      toggleInCollection,
      updatePreferences,
      resetWorkspace,
      openAsset,
      closeAsset,
      notify,
    ],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      <div className="workspace-root" data-reduce-motion={preferences.reduceMotion ? "true" : "false"}>
        {children}
        <AssetDrawer />
        <div className="toast-region" aria-live="polite" aria-atomic="true">
          {toast ? (
            <div className="toast" key={toast.id} role="status">
              <span className="toast-dot" aria-hidden="true" />
              {toast.message}
            </div>
          ) : null}
        </div>
      </div>
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return context;
}
