"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import type { Asset } from "@/lib/types";
import { getCategory } from "@/lib/data";
import { useWorkspace } from "./workspace-provider";
import { AssetPreview } from "./asset-preview";

interface Props {
  asset: Asset;
  variant?: "grid" | "row";
}

export function AssetCard({ asset, variant = "grid" }: Props) {
  const { isSaved, toggleSave, openAsset, preferences } = useWorkspace();
  const saved = isSaved(asset.id);
  const category = getCategory(asset.category);

  return (
    <article
      className={`asset-card asset-card-${variant}${preferences.compactCards ? " is-compact" : ""}`}
    >
      <button
        type="button"
        className="asset-card-open"
        onClick={() => openAsset(asset.id)}
        aria-label={`Open details for ${asset.name}`}
      >
        <AssetPreview asset={asset} />
        <span className="asset-card-tag">{category.label}</span>
        {asset.featured ? <span className="asset-card-featured">Editor&apos;s pick</span> : null}
      </button>
      <div className="asset-card-body">
        <div className="asset-card-heading">
          <div>
            <h3 className="asset-card-title">
              <button type="button" onClick={() => openAsset(asset.id)}>
                {asset.name}
              </button>
            </h3>
            <p className="asset-card-creator">{asset.creator}</p>
          </div>
          <button
            type="button"
            className={`save-button${saved ? " is-saved" : ""}`}
            onClick={() => toggleSave(asset.id)}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${asset.name} from saved` : `Save ${asset.name}`}
          >
            {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
            <span>{saved ? "Saved" : "Save"}</span>
          </button>
        </div>
        {variant === "row" ? <p className="asset-card-desc">{asset.description}</p> : null}
        <p className="asset-card-meta">{asset.meta}</p>
      </div>
    </article>
  );
}
