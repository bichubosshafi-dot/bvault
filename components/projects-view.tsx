"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { ArrowUpRight, ChevronDown, FolderKanban, Layers } from "lucide-react";
import { SAMPLE_PROJECTS, getAssetsByIds } from "@/lib/data";
import type { Project } from "@/lib/types";
import { AssetCard } from "./asset-card";

type StatusFilter = "All" | Project["status"];
const FILTERS: StatusFilter[] = ["All", "In progress", "In review", "Archived"];

export function ProjectsView() {
  const [filter, setFilter] = useState<StatusFilter>("All");
  const [openId, setOpenId] = useState<string | null>(SAMPLE_PROJECTS[0]?.id ?? null);

  const visible = useMemo(
    () => (filter === "All" ? SAMPLE_PROJECTS : SAMPLE_PROJECTS.filter((p) => p.status === filter)),
    [filter],
  );

  const activeCount = SAMPLE_PROJECTS.filter((p) => p.status !== "Archived").length;
  const linkedAssetCount = new Set(SAMPLE_PROJECTS.flatMap((p) => p.assetIds)).size;

  return (
    <div className="view projects-view">
      <section className="hero hero-compact">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Projects
          </span>
          <h1 className="hero-title">
            Work in progress, <em>clearly kept.</em>
          </h1>
          <p className="hero-sub">
            Sample projects show how assets come together. Open a project to see its linked pieces
            and save them to your workspace.
          </p>
        </div>
        <dl className="hero-stats" aria-label="Project summary">
          <div>
            <dt>Active projects</dt>
            <dd>{String(activeCount).padStart(2, "0")}</dd>
          </div>
          <div>
            <dt>Linked assets</dt>
            <dd>{String(linkedAssetCount).padStart(2, "0")}</dd>
          </div>
        </dl>
      </section>

      <div className="segmented-row">
        <div className="chip-scroller" role="group" aria-label="Filter projects by status">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              className={`filter-chip${filter === item ? " is-active" : ""}`}
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
            >
              {item}
              <span className="chip-count">
                {item === "All"
                  ? SAMPLE_PROJECTS.length
                  : SAMPLE_PROJECTS.filter((p) => p.status === item).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <FolderKanban size={22} />
          </span>
          <h2>No projects in this state.</h2>
          <p>Pick another status filter to see the sample projects again.</p>
          <button type="button" className="button button-lime" onClick={() => setFilter("All")}>
            Show all projects
          </button>
        </div>
      ) : (
        <div className="project-list">
          {visible.map((project, index) => {
            const open = openId === project.id;
            const assets = getAssetsByIds(project.assetIds);
            return (
              <article
                key={project.id}
                className={`project-card${open ? " is-open" : ""}`}
                style={
                  {
                    "--prj-a": project.palette[0],
                    "--prj-b": project.palette[1],
                    "--prj-c": project.palette[2],
                  } as CSSProperties
                }
              >
                <div className="project-main">
                  <div className="project-cover" aria-hidden="true">
                    <span className="project-cover-index">{String(index + 1).padStart(2, "0")}</span>
                    <div className="project-cover-art">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                  <div className="project-info">
                    <div className="project-topline">
                      <span className={`status-pill status-${project.status.toLowerCase().replace(/\s+/g, "-")}`}>
                        {project.status}
                      </span>
                      <span className="project-updated">Updated {project.updated}</span>
                    </div>
                    <h2 className="project-title">{project.title}</h2>
                    <p className="project-client">
                      {project.client} <span aria-hidden="true">·</span> {project.type}
                    </p>
                    <p className="project-desc">{project.description}</p>
                    <div className="project-progress">
                      <div className="progress-head">
                        <span>Progress</span>
                        <strong>{project.progress}%</strong>
                      </div>
                      <div
                        className="progress-track"
                        role="progressbar"
                        aria-valuenow={project.progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${project.title} progress`}
                      >
                        <span style={{ width: `${project.progress}%` }} />
                      </div>
                    </div>
                    <div className="project-actions">
                      <button
                        type="button"
                        className="button button-ghost"
                        onClick={() => setOpenId(open ? null : project.id)}
                        aria-expanded={open}
                        aria-controls={`project-panel-${project.id}`}
                      >
                        <Layers size={16} aria-hidden="true" />
                        {open ? "Hide assets" : `View ${assets.length} linked assets`}
                        <ChevronDown
                          size={16}
                          className={`chevron${open ? " is-open" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {open ? (
                  <div className="project-panel" id={`project-panel-${project.id}`}>
                    <div className="project-panel-head">
                      <span className="eyebrow">
                        <span className="eyebrow-dot" aria-hidden="true" />
                        Assets in this project
                      </span>
                      <span className="project-panel-note">
                        <ArrowUpRight size={14} aria-hidden="true" />
                        Sample links, stored in code
                      </span>
                    </div>
                    <div className="project-assets">
                      {assets.map((asset) => (
                        <AssetCard key={asset.id} asset={asset} variant="row" />
                      ))}
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
