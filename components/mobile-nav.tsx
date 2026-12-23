"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, FolderKanban, LayoutGrid, Layers, SlidersHorizontal } from "lucide-react";
import { useWorkspace } from "./workspace-provider";

const MOBILE_NAV = [
  { href: "/library", label: "Library", icon: LayoutGrid },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/saved", label: "Saved", icon: Bookmark, badge: "saved" as const },
  { href: "/collections", label: "Collections", icon: Layers, badge: "collections" as const },
  { href: "/settings", label: "Settings", icon: SlidersHorizontal },
];

export function MobileNav() {
  const pathname = usePathname();
  const { savedIds, collections } = useWorkspace();

  return (
    <nav className="mobile-nav" aria-label="Primary mobile navigation">
      {MOBILE_NAV.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        const count =
          item.badge === "saved"
            ? savedIds.length
            : item.badge === "collections"
              ? collections.length
              : null;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`mobile-nav-link${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <span className="mobile-nav-icon">
              <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
              {count !== null && count > 0 ? <span className="mobile-nav-badge">{count}</span> : null}
            </span>
            <span className="mobile-nav-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
