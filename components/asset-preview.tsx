import type { CSSProperties } from "react";
import type { Asset } from "@/lib/types";

function seeded(seed: number, index: number): number {
  const x = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface Props {
  asset: Asset;
  size?: "card" | "large" | "mini";
}

export function AssetPreview({ asset, size = "card" }: Props) {
  const [base, mid, light] = asset.palette;
  const style = {
    "--p-base": base,
    "--p-mid": mid,
    "--p-light": light,
  } as CSSProperties;

  return (
    <div
      className={`asset-preview preview-${asset.previewKind} preview-v${asset.variant} preview-${size}`}
      style={style}
      aria-hidden="true"
    >
      {asset.previewKind === "overlay" ? <OverlayArt asset={asset} /> : null}
      {asset.previewKind === "waveform" ? <WaveformArt asset={asset} /> : null}
      {asset.previewKind === "lut" ? <LutArt asset={asset} /> : null}
      {asset.previewKind === "font" ? <FontArt asset={asset} /> : null}
      {asset.previewKind === "template" ? <TemplateArt asset={asset} /> : null}
    </div>
  );
}

function OverlayArt({ asset }: { asset: Asset }) {
  const dots = Array.from({ length: 10 }, (_, i) => ({
    left: `${Math.round(seeded(asset.variant + 3, i) * 88) + 4}%`,
    top: `${Math.round(seeded(asset.variant + 9, i + 20) * 82) + 6}%`,
    size: 2 + Math.round(seeded(asset.variant + 5, i + 40) * 5),
    opacity: 0.2 + seeded(asset.variant + 1, i + 60) * 0.45,
  }));
  return (
    <>
      <div className="ovl-glow" />
      <div className="ovl-streak" />
      <div className="ovl-grain" />
      {dots.map((dot, i) => (
        <span
          key={i}
          className="ovl-dot"
          style={{
            left: dot.left,
            top: dot.top,
            width: dot.size,
            height: dot.size,
            opacity: dot.opacity,
          }}
        />
      ))}
    </>
  );
}

function WaveformArt({ asset }: { asset: Asset }) {
  const bars = Array.from({ length: 44 }, (_, i) => {
    const envelope = Math.sin((i / 43) * Math.PI);
    const jitter = 0.25 + seeded(asset.variant + 11, i) * 0.75;
    const spike = i === 12 || i === 13 || i === 28 ? 1.25 : 1;
    return Math.max(0.1, Math.min(1, envelope * jitter * spike + 0.06));
  });
  return (
    <div className="wave-wrap">
      <div className="wave-bars">
        {bars.map((height, i) => (
          <span key={i} style={{ height: `${Math.round(height * 100)}%` }} />
        ))}
      </div>
      <div className="wave-meta">
        <span>{asset.variant % 2 === 0 ? "SUB · 48k" : "TAPE · 48k"}</span>
        <span>00:0{asset.variant + 2}</span>
      </div>
    </div>
  );
}

function LutArt({ asset }: { asset: Asset }) {
  const labels = ["Rec.709", "Obsidian", "Lift", "Gain"];
  return (
    <div className="lut-wrap">
      <div className="lut-frame">
        <div className="lut-swatch lut-a" />
        <div className="lut-swatch lut-b" />
        <div className="lut-swatch lut-c" />
        <div className="lut-horizon" />
        <div className="lut-sun" />
      </div>
      <div className="lut-strip">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} style={{ opacity: 0.35 + i * 0.2 }} />
        ))}
        <em>{labels[asset.variant % labels.length]}</em>
      </div>
    </div>
  );
}

function FontArt({ asset }: { asset: Asset }) {
  const glyph = ["Aa", "Rr", "Gg", "Qq"][asset.variant % 4];
  const label = ["Display Serif", "Grotesk Mono", "Harbor Sans", "Editorial"][asset.variant % 4];
  return (
    <div className="font-wrap">
      <span className="font-glyph">{glyph}</span>
      <div className="font-specimen">
        <span className="font-sample-name">{asset.name}</span>
        <span className="font-sample-line">Handgloves &amp; 0123</span>
        <span className="font-sample-cat">{label}</span>
      </div>
    </div>
  );
}

function TemplateArt({ asset }: { asset: Asset }) {
  return (
    <div className="tpl-wrap">
      <div className="tpl-board">
        <div className="tpl-eyebrow" />
        <div className="tpl-title tpl-title-a" />
        <div className="tpl-title tpl-title-b" />
        <div className="tpl-rule" />
        <div className="tpl-meta">
          <span />
          <span />
        </div>
        <div className="tpl-accent" />
      </div>
      <div className="tpl-foot">
        <span>{["TITLE CARD", "LOWER THIRD", "COVER SYSTEM", "CHAPTER"][asset.variant % 4]}</span>
        <span>{asset.variant % 2 === 0 ? "16:9" : "9:16"}</span>
      </div>
    </div>
  );
}
