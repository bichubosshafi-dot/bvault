"use client";

import { useState } from "react";
import { FolderPlus, Layers, Plus, Trash2, X } from "lucide-react";
import { getAssetsByIds } from "@/lib/data";
import { AssetCard } from "./asset-card";
import { AssetPreview } from "./asset-preview";
import { useWorkspace } from "./workspace-provider";

export function CollectionsView() {
  const { collections, createCollection, deleteCollection, toggleInCollection } = useWorkspace();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const selected =
    collections.find((collection) => collection.id === selectedId) ?? collections[0] ?? null;
  const selectedAssets = selected ? getAssetsByIds(selected.assetIds) : [];

  const handleCreate = () => {
    const created = createCollection(name);
    if (created) {
      setName("");
      setCreating(false);
      setSelectedId(created);
    }
  };

  return (
    <div className="view collections-view">
      <section className="hero hero-compact">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Collections
          </span>
          <h1 className="hero-title">
            Group assets by <em>project or mood.</em>
          </h1>
          <p className="hero-sub">
            Collections are made on this device and saved in your browser. Open one to review its
            assets, add more from the library, or start a new set.
          </p>
        </div>
        <div className="hero-action">
          <button
            type="button"
            className="button button-lime"
            onClick={() => setCreating((value) => !value)}
            aria-expanded={creating}
          >
            {creating ? <X size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
            {creating ? "Cancel" : "New collection"}
          </button>
        </div>
      </section>

      {creating ? (
        <div className="create-panel">
          <span className="create-panel-icon" aria-hidden="true">
            <FolderPlus size={18} />
          </span>
          <div className="create-panel-field">
            <label htmlFor="new-collection-name">Collection name</label>
            <input
              id="new-collection-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleCreate();
                if (event.key === "Escape") setCreating(false);
              }}
              placeholder="e.g. Spring campaign — teaser"
              maxLength={48}
              autoFocus
            />
          </div>
          <button
            type="button"
            className="button button-lime"
            onClick={handleCreate}
            disabled={!name.trim()}
          >
            Create collection
          </button>
        </div>
      ) : null}

      {collections.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <Layers size={22} />
          </span>
          <h2>No collections yet.</h2>
          <p>Create a collection, then add saved assets from the library or from any asset card.</p>
          <button type="button" className="button button-lime" onClick={() => setCreating(true)}>
            New collection
          </button>
        </div>
      ) : (
        <>
          <div className="collection-grid">
            {collections.map((collection) => {
              const assets = getAssetsByIds(collection.assetIds);
              const active = selected?.id === collection.id;
              return (
                <button
                  key={collection.id}
                  type="button"
                  className={`collection-card${active ? " is-active" : ""}`}
                  onClick={() => setSelectedId(collection.id)}
                  aria-pressed={active}
                >
                  <span className="collection-cover" aria-hidden="true">
                    {assets.length > 0 ? (
                      assets.slice(0, 3).map((asset) => (
                        <span className="collection-cover-item" key={asset.id}>
                          <AssetPreview asset={asset} size="mini" />
                        </span>
                      ))
                    ) : (
                      <span className="collection-cover-empty">
                        <Layers size={20} />
                      </span>
                    )}
                  </span>
                  <span className="collection-copy">
                    <span className="collection-name">{collection.name}</span>
                    <span className="collection-meta">
                      {assets.length} {assets.length === 1 ? "asset" : "assets"}
                      {collection.description ? ` · ${collection.description}` : ""}
                    </span>
                  </span>
                  <span className="collection-arrow" aria-hidden="true">
                    <Plus size={15} />
                  </span>
                </button>
              );
            })}
          </div>

          {selected ? (
            <section className="collection-detail" aria-labelledby="collection-detail-title">
              <div className="collection-detail-head">
                <div>
                  <span className="eyebrow">
                    <span className="eyebrow-dot" aria-hidden="true" />
                    Collection
                  </span>
                  <h2 id="collection-detail-title" className="section-title">
                    {selected.name}
                  </h2>
                  <p className="section-sub">
                    {selected.description || "No description. Add assets from the library to fill this collection."}
                  </p>
                </div>
                <button
                  type="button"
                  className="button button-danger"
                  onClick={() => {
                    deleteCollection(selected.id);
                    setSelectedId(null);
                  }}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  Delete collection
                </button>
              </div>

              {selectedAssets.length === 0 ? (
                <div className="empty-inline">
                  <p>This collection is empty. Open assets in the library and add them here.</p>
                </div>
              ) : (
                <div className="asset-grid asset-grid-dense">
                  {selectedAssets.map((asset) => (
                    <div className="collection-asset" key={asset.id}>
                      <AssetCard asset={asset} variant="row" />
                      <button
                        type="button"
                        className="remove-from-collection"
                        onClick={() => toggleInCollection(asset.id, selected.id)}
                        aria-label={`Remove ${asset.name} from ${selected.name}`}
                      >
                        <X size={14} aria-hidden="true" />
                        Remove from collection
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
