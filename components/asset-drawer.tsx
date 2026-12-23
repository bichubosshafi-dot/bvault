"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, Check, FolderPlus, Info, X } from "lucide-react";
import { ASSET_MAP, getCategory, getAssetsByIds } from "@/lib/data";
import { useWorkspace } from "./workspace-provider";
import { AssetPreview } from "./asset-preview";

export function AssetDrawer() {
  const {
    activeAssetId,
    openAsset,
    closeAsset,
    isSaved,
    toggleSave,
    collections,
    toggleInCollection,
    createCollection,
  } = useWorkspace();
  const [newCollection, setNewCollection] = useState("");
  const asset = activeAssetId ? ASSET_MAP[activeAssetId] : null;

  useEffect(() => {
    if (!asset) return;
    setNewCollection("");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAsset();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [asset, closeAsset]);

  if (!asset) return null;

  const category = getCategory(asset.category);
  const saved = isSaved(asset.id);
  const related = getAssetsByIds(
    getAssetsByIds(collections.flatMap((c) => c.assetIds))
      .filter((a) => a.category === asset.category && a.id !== asset.id)
      .map((a) => a.id)
      .filter((id, index, list) => list.indexOf(id) === index),
  );

  const handleCreate = () => {
    const created = createCollection(newCollection);
    if (created) {
      toggleInCollection(asset.id, created);
      setNewCollection("");
    }
  };

  return (
    <div className="drawer-layer" role="presentation">
      <button
        type="button"
        className="drawer-backdrop"
        aria-label="Close asset details"
        onClick={closeAsset}
      />
      <aside
        key={asset.id}
        className="asset-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="asset-drawer-title"
      >
        <div className="drawer-handle" aria-hidden="true" />
        <header className="drawer-header">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            {category.singular} · Sample asset
          </span>
          <button type="button" className="icon-button" onClick={closeAsset} aria-label="Close">
            <X size={18} />
          </button>
        </header>

        <div className="drawer-scroll">
          <div className="drawer-preview">
            <AssetPreview asset={asset} size="large" />
          </div>

          <div className="drawer-title-row">
            <h2 id="asset-drawer-title" className="drawer-title">
              {asset.name}
            </h2>
            <button
              type="button"
              className={`button ${saved ? "button-ghost" : "button-lime"}`}
              onClick={() => toggleSave(asset.id)}
              aria-pressed={saved}
            >
              {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
              {saved ? "Saved" : "Save asset"}
            </button>
          </div>

          <p className="drawer-byline">
            {asset.creator} <span aria-hidden="true">·</span> {asset.meta}
          </p>
          <p className="drawer-description">{asset.description}</p>

          <div className="tag-row" aria-label="Tags">
            {asset.tags.map((tag) => (
              <span className="tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>

          <div className="drawer-note">
            <Info size={15} aria-hidden="true" />
            <p>
              Illustrative sample only. This item is not licensed, not real, and cannot be
              downloaded.
            </p>
          </div>

          <section className="drawer-section" aria-labelledby="drawer-collections-title">
            <h3 id="drawer-collections-title" className="drawer-section-title">
              Collections
            </h3>
            {collections.length === 0 ? (
              <p className="muted-copy">No collections yet. Create one below.</p>
            ) : (
              <ul className="collection-picks">
                {collections.map((collection) => {
                  const included = collection.assetIds.includes(asset.id);
                  return (
                    <li key={collection.id}>
                      <button
                        type="button"
                        className={`collection-pick${included ? " is-included" : ""}`}
                        onClick={() => toggleInCollection(asset.id, collection.id)}
                        aria-pressed={included}
                      >
                        <span className="collection-pick-check" aria-hidden="true">
                          {included ? <Check size={13} strokeWidth={2.6} /> : null}
                        </span>
                        <span className="collection-pick-name">{collection.name}</span>
                        <span className="collection-pick-count">{collection.assetIds.length}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="collection-create">
              <FolderPlus size={16} aria-hidden="true" />
              <input
                type="text"
                value={newCollection}
                onChange={(event) => setNewCollection(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleCreate();
                }}
                placeholder="New collection name"
                aria-label="New collection name"
                maxLength={48}
              />
              <button
                type="button"
                className="button button-ghost button-small"
                onClick={handleCreate}
                disabled={!newCollection.trim()}
              >
                Create
              </button>
            </div>
          </section>

          {related.length > 0 ? (
            <section className="drawer-section" aria-labelledby="drawer-related-title">
              <h3 id="drawer-related-title" className="drawer-section-title">
                More in {category.label}
              </h3>
              <div className="related-list">
                {related.slice(0, 3).map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className="related-item"
                    onClick={() => openAsset(item.id)}
                  >
                    <span className="related-thumb">
                      <AssetPreview asset={item} size="mini" />
                    </span>
                    <span className="related-copy">
                      <strong>{item.name}</strong>
                      <span>{item.meta}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
