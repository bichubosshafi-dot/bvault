"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownAZ,
  BookmarkCheck,
  Clapperboard,
  Grid2x2,
  LayoutTemplate,
  Search,
  Sparkles,
  Type,
  AudioLines,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ASSETS, CATEGORIES, countByCategory, getCategory } from "@/lib/data";
import type { CategoryId } from "@/lib/types";
import { AssetCard } from "./asset-card";
import { useWorkspace } from "./workspace-provider";

type SortKey = "featured" | "az" | "newest";

const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  overlays: Sparkles,
  "sound-effects": AudioLines,
  luts: Clapperboard,
  fonts: Type,
  templates: LayoutTemplate,
};

export function LibraryView() {
  const { savedIds, hydrated } = useWorkspace();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [savedOnly, setSavedOnly] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const counts = useMemo(() => countByCategory(), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = ASSETS.filter((asset) => {
      if (category !== "all" && asset.category !== category) return false;
      if (savedOnly && !savedIds.includes(asset.id)) return false;
      if (!needle) return true;
      const haystack = [
        asset.name,
        asset.creator,
        asset.description,
        asset.meta,
        asset.tags.join(" "),
        getCategory(asset.category).label,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });

    const sorted = [...filtered];
    if (sort === "az") sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "newest") sorted.reverse();
    if (sort === "featured") {
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return sorted;
  }, [query, category, sort, savedOnly, savedIds]);

  const activeCategory = category === "all" ? null : getCategory(category);
  const hasFilters = query.trim() !== "" || category !== "all" || savedOnly;

  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    setSavedOnly(false);
  };

  return (
    <div className="view library-view">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Creator workspace · Sample library
          </span>
          <h1 className="hero-title">
            Find the right piece. <em>Keep the good ones.</em>
          </h1>
          <p className="hero-sub">
            Search {ASSETS.length} illustrative assets across five categories. Save what fits, then
            group it into collections for your projects.
          </p>
        </div>
        <dl className="hero-stats" aria-label="Library summary">
          <div>
            <dt>Sample assets</dt>
            <dd>{String(ASSETS.length).padStart(2, "0")}</dd>
          </div>
          <div>
            <dt>Categories</dt>
            <dd>{String(CATEGORIES.length).padStart(2, "0")}</dd>
          </div>
          <div>
            <dt>Saved</dt>
            <dd>{String(hydrated ? savedIds.length : 0).padStart(2, "0")}</dd>
          </div>
        </dl>
      </section>

      <section className="library-controls" aria-label="Search and filter assets">
        <div className="search-field">
          <Search size={18} aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setQuery("");
            }}
            placeholder="Search assets, tags, creators…"
            aria-label="Search assets"
            autoComplete="off"
          />
          {query ? (
            <button type="button" className="search-clear" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={15} />
            </button>
          ) : (
            <kbd className="search-kbd" aria-hidden="true">
              /
            </kbd>
          )}
        </div>

        <div className="control-row">
          <div className="chip-scroller" role="group" aria-label="Filter by category">
            <button
              type="button"
              className={`filter-chip${category === "all" ? " is-active" : ""}`}
              onClick={() => setCategory("all")}
              aria-pressed={category === "all"}
            >
              <Grid2x2 size={15} aria-hidden="true" />
              All
              <span className="chip-count">{ASSETS.length}</span>
            </button>
            {CATEGORIES.map((item) => {
              const Icon = CATEGORY_ICONS[item.id];
              const active = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`filter-chip${active ? " is-active" : ""}`}
                  onClick={() => setCategory(item.id)}
                  aria-pressed={active}
                >
                  <Icon size={15} aria-hidden="true" />
                  {item.label}
                  <span className="chip-count">{counts[item.id]}</span>
                </button>
              );
            })}
          </div>

          <div className="control-tools">
            <button
              type="button"
              className={`saved-toggle${savedOnly ? " is-active" : ""}`}
              onClick={() => setSavedOnly((value) => !value)}
              aria-pressed={savedOnly}
            >
              <BookmarkCheck size={15} aria-hidden="true" />
              Saved only
            </button>
            <label className="sort-field">
              <ArrowDownAZ size={15} aria-hidden="true" />
              <span className="sr-only">Sort assets</span>
              <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
                <option value="featured">Featured first</option>
                <option value="az">Name A–Z</option>
                <option value="newest">Newest first</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      <div className="results-bar">
        <p className="results-count" aria-live="polite">
          <strong>{results.length}</strong> {results.length === 1 ? "asset" : "assets"}
          {activeCategory ? (
            <>
              {" "}
              in <span className="results-accent">{activeCategory.label}</span>
            </>
          ) : null}
          {query.trim() ? (
            <>
              {" "}
              for “<span className="results-accent">{query.trim()}</span>”
            </>
          ) : null}
          {savedOnly ? <> · saved only</> : null}
        </p>
        {hasFilters ? (
          <button type="button" className="text-button" onClick={clearFilters}>
            Clear filters
          </button>
        ) : (
          <p className="results-note">All previews are illustrative samples.</p>
        )}
      </div>

      {results.length > 0 ? (
        <div className={`asset-grid${savedOnly || category !== "all" ? " asset-grid-dense" : ""}`}>
          {results.map((asset) => (
            <AssetCard key={asset.id} asset={asset} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <Search size={22} />
          </span>
          <h2>No assets match this search.</h2>
          <p>
            {savedOnly
              ? "Nothing saved here yet. Turn off “Saved only” or clear the filters to see the full sample library."
              : "Try a shorter word, a different category, or clear the filters."}
          </p>
          <button type="button" className="button button-lime" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
