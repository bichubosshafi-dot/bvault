"use client";

import Link from "next/link";
import { ArrowRight, Bookmark } from "lucide-react";
import { getAssetsByIds } from "@/lib/data";
import { AssetCard } from "./asset-card";
import { useWorkspace } from "./workspace-provider";

export function SavedView() {
  const { savedIds, hydrated } = useWorkspace();
  const assets = getAssetsByIds(savedIds);

  return (
    <div className="view saved-view">
      <section className="hero hero-compact">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Saved assets
          </span>
          <h1 className="hero-title">
            The shortlist, <em>ready when you are.</em>
          </h1>
          <p className="hero-sub">
            Every asset you save lands here. Saved items stay in this browser and update the counters
            in the sidebar and mobile navigation.
          </p>
        </div>
        <dl className="hero-stats" aria-label="Saved summary">
          <div>
            <dt>Saved assets</dt>
            <dd>{String(hydrated ? assets.length : 0).padStart(2, "0")}</dd>
          </div>
        </dl>
      </section>

      {!hydrated ? (
        <div className="asset-grid">
          {[0, 1, 2].map((item) => (
            <div className="skeleton-card" key={item} aria-hidden="true">
              <span className="skeleton-preview" />
              <span className="skeleton-line" />
              <span className="skeleton-line skeleton-line-short" />
            </div>
          ))}
        </div>
      ) : assets.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <Bookmark size={22} />
          </span>
          <h2>Nothing saved yet.</h2>
          <p>Use the Save button on any asset card. It will show up here right away.</p>
          <Link href="/library" className="button button-lime">
            Browse the library
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <>
          <div className="results-bar">
            <p className="results-count">
              <strong>{assets.length}</strong> {assets.length === 1 ? "saved asset" : "saved assets"}
            </p>
            <p className="results-note">Stored locally on this device.</p>
          </div>
          <div className="asset-grid">
            {assets.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
