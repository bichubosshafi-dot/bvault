"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  Cloud,
  CloudCheck,
  CloudOff,
  FolderKanban,
  LayoutGrid,
  Layers,
  SlidersHorizontal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Brand } from "./brand";
import { SYNC_NOTE } from "@/lib/supabase";
import { useWorkspace } from "./workspace-provider";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: "saved" | "collections";
}

export const MAIN_NAV: NavItem[] = [
  { href: "/library", label: "Library", icon: LayoutGrid },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/collections", label: "Collections", icon: Layers, badge: "collections" },
  { href: "/saved", label: "Saved", icon: Bookmark, badge: "saved" },
];

const ACCOUNT_NAV: NavItem[] = [{ href: "/settings", label: "Profile & settings", icon: SlidersHorizontal }];

export function Sidebar() {
  const pathname = usePathname();
  const { savedIds, collections, preferences, syncStatus } = useWorkspace();

  const workspaceCard = (() => {
    if (syncStatus === "synced" || syncStatus === "syncing") {
      return {
        icon: <CloudCheck size={16} aria-hidden="true" />,
        title: "Cloud workspace",
        text: SYNC_NOTE.synced,
      };
    }
    if (syncStatus === "connecting") {
      return {
        icon: <Cloud size={16} aria-hidden="true" />,
        title: "Connecting",
        text: SYNC_NOTE.connecting,
      };
    }
    if (syncStatus === "error") {
      return {
        icon: <CloudOff size={16} aria-hidden="true" />,
        title: "Sync paused",
        text: SYNC_NOTE.error,
      };
    }
    return {
      icon: <CloudOff size={16} aria-hidden="true" />,
      title: "Local workspace",
      text: "Saved assets, collections and settings stay on this device.",
    };
  })();

  const badgeValue = (badge?: NavItem["badge"]) => {
    if (badge === "saved") return savedIds.length;
    if (badge === "collections") return collections.length;
    return null;
  };

  const initials = preferences.displayName
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <Brand />
        <p className="sidebar-section-label">Workspace</p>
        <nav className="sidebar-nav" aria-label="Workspace">
          {MAIN_NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            const count = badgeValue(item.badge);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                <span>{item.label}</span>
                {count !== null ? <span className="nav-count">{count}</span> : null}
              </Link>
            );
          })}
        </nav>

        <p className="sidebar-section-label">Account</p>
        <nav className="sidebar-nav" aria-label="Account">
          {ACCOUNT_NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className={`local-card is-${syncStatus}`}>
          {workspaceCard.icon}
          <div>
            <strong>{workspaceCard.title}</strong>
            <p>{workspaceCard.text}</p>
          </div>
        </div>
        <Link href="/settings" className="profile-mini" aria-label="Open profile and settings">
          <span className="avatar" aria-hidden="true">
            {initials || "BV"}
          </span>
          <span className="profile-mini-copy">
            <strong>{preferences.displayName}</strong>
            <span>{preferences.role}</span>
          </span>
          <span className="profile-mini-dot" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
