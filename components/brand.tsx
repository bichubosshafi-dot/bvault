import Link from "next/link";
import type { CSSProperties } from "react";

interface Props {
  compact?: boolean;
}

export function Brand({ compact = false }: Props) {
  return (
    <Link href="/library" className={`brand${compact ? " brand-compact" : ""}`} aria-label="BVAULT home">
      <span className="brand-mark" aria-hidden="true">
        <span />
        <span />
      </span>
      <span className="brand-text">
        <span className="brand-name">BVAULT</span>
        {!compact ? <span className="brand-sub">The Creator&apos;s Workspace</span> : null}
      </span>
    </Link>
  );
}

export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <span
      className="brand-mark brand-mark-static"
      style={{ width: size, height: size } as CSSProperties}
      aria-hidden="true"
    >
      <span />
      <span />
    </span>
  );
}
