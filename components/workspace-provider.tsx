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
import type { Collection, Preferences } from "@/lib/types";
import { AssetDrawer } from "./asset-drawer";

const STORAGE_KEY = "bvault.workspace.v1";

interface Toast {
  id: number;
  message: string;
}

interface WorkspaceContextValue {
  hydrated: boolean;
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

function isStoredState(value: unknown): value is StoredState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<StoredState>;
  return (
    Array.isArray(candidate.savedIds) &&
    candidate.savedIds.every((id) => typeof id === "string") &&
    Array.isArray(candidate.collections) &&
    candidate.collections.every(
      (c) =>
        c &&
        typeof c.id === "string" &&
        typeof c.name === "string" &&
        typeof c.description === "string" &&
        Array.isArray(c.assetIds),
    ) &&
    typeof candidate.preferences === "object" &&
    candidate.preferences !== null
  );
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(DEFAULT_SAVED_IDS);
  const [collections, setCollections] = useState<Collection[]>(DEFAULT_COLLECTIONS);
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [activeAssetId, setActiveAssetId] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isStoredState(parsed)) {
          setSavedIds(parsed.savedIds.filter((id) => Boolean(ASSET_MAP[id])));
          setCollections(
            parsed.collections.map((c) => ({
              ...c,
              assetIds: c.assetIds.filter((id) => Boolean(ASSET_MAP[id])),
            })),
          );
          setPreferences({ ...DEFAULT_PREFERENCES, ...parsed.preferences });
        }
      }
    } catch {
      // Ignore unreadable local data and keep the defaults.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: StoredState = { savedIds, collections, preferences };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Local storage can be full or blocked. The workspace still works in memory.
    }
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
