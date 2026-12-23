"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  FolderKanban,
  LayoutGrid,
  Layers,
  Settings2,
  SlidersHorizontal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Brand } from "./brand";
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
  const { savedIds, collections, preferences } = useWorkspace();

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
        <div className="local-card">
          <Settings2 size={16} aria-hidden="true" />
          <div>
            <strong>Local workspace</strong>
            <p>Saved assets, collections and settings stay on this device.</p>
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
