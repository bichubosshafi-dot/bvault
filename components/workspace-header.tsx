"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, SlidersHorizontal } from "lucide-react";
import { Brand } from "./brand";
import { SYNC_LABEL, SYNC_NOTE } from "@/lib/supabase";
import { useWorkspace } from "./workspace-provider";

const TITLES: Record<string, string> = {
  "/library": "Library",
  "/projects": "Projects",
  "/collections": "Collections",
  "/saved": "Saved",
  "/settings": "Profile & settings",
};

export function WorkspaceHeader() {
  const pathname = usePathname();
  const { preferences, syncStatus } = useWorkspace();
  const title = TITLES[pathname] ?? "Library";

  const initials = preferences.displayName
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-mobile-brand">
        <Brand compact />
      </div>

      <div className="topbar-crumbs" aria-label="Breadcrumb">
        <span className="topbar-root">Creator Workspace</span>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="topbar-current">{title}</span>
      </div>

      <div className="topbar-actions">
        <span className={`sync-pill is-${syncStatus}`} title={SYNC_NOTE[syncStatus]}>
          <span className="sync-pill-dot" aria-hidden="true" />
          <span className="sync-pill-label">{SYNC_LABEL[syncStatus]}</span>
        </span>
        <Link href="/settings" className="topbar-icon" aria-label="Profile and settings">
          <SlidersHorizontal size={17} aria-hidden="true" />
        </Link>
        <Link href="/settings" className="avatar avatar-small" aria-label="Open profile">
          {initials || "BV"}
        </Link>
      </div>
    </header>
  );
}
