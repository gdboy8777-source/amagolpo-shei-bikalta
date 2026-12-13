import React from "react";
import { loadFont as loadBaloo } from "@remotion/google-fonts/BalooDa2";
import { loadFont as loadAnek } from "@remotion/google-fonts/AnekBangla";

const baloo = loadBaloo("normal", { weights: ["700", "800"], subsets: ["bengali", "latin"] });
const anek = loadAnek("normal", { weights: ["800"], subsets: ["bengali", "latin"] });
export const HEAD_FONT = baloo.fontFamily;
export const ALT_FONT = anek.fontFamily;

export const C = {
  yellow: "#ffd51f",
  red: "#ee2430",
  white: "#ffffff",
  ink: "#13081c",
  cream: "#fff3d6",
  orange: "#ff8a1f",
  cyan: "#43e0ff",
};

export type Line = { t: string; size: number; fill?: string; stroke?: number; font?: string; dx?: number; rot?: number };

/** chunky outlined headline (Bengali, thumbnail style) */
export const Headline: React.FC<{ x: number; y: number; lines: Line[]; rot?: number; align?: "left" | "right" | "center"; lh?: number; width?: number }> = ({ x, y, lines, rot = 0, align = "left", lh = 0.98, width }) => (
  <div
    style={{
      position: "absolute",
      left: align === "right" ? undefined : x,
      right: align === "right" ? x : undefined,
      top: y,
      width,
      textAlign: align,
      transform: `rotate(${rot}deg)`,
      transformOrigin: align === "right" ? "100% 0" : "0 0",
      filter: "drop-shadow(0 12px 0 rgba(10,2,18,0.85)) drop-shadow(0 0 22px rgba(0,0,0,0.45))",
    }}
  >
    {lines.map((l, i) => (
      <div
        key={i}
        style={{
          fontFamily: l.font ?? HEAD_FONT,
          fontWeight: 800,
          fontSize: l.size,
          lineHeight: lh,
          color: l.fill ?? C.white,
          WebkitTextStroke: `${l.stroke ?? Math.round(l.size * 0.085)}px ${C.ink}`,
          paintOrder: "stroke fill",
          marginLeft: l.dx ?? 0,
          transform: l.rot ? `rotate(${l.rot}deg)` : undefined,
          whiteSpace: "nowrap",
          letterSpacing: 1,
        }}
      >
        {l.t}
      </div>
    ))}
  </div>
);

/** tilted red label like on the channel's other thumbnails */
export const Tag: React.FC<{ x: number; y: number; text: string; size?: number; rot?: number; bg?: string; color?: string; align?: "left" | "right" }> = ({ x, y, text, size = 64, rot = -3, bg = C.red, color = "#fff", align = "left" }) => (
  <div
    style={{
      position: "absolute",
      left: align === "left" ? x : undefined,
      right: align === "right" ? x : undefined,
      top: y,
      transform: `rotate(${rot}deg)`,
      padding: `${size * 0.1}px ${size * 0.42}px ${size * 0.16}px`,
      background: `linear-gradient(180deg, ${bg} 0%, ${bg} 100%)`,
      border: `${Math.max(4, size * 0.08)}px solid #fff`,
      borderRadius: size * 0.22,
      boxShadow: "0 10px 0 rgba(10,2,18,0.8), 0 0 30px rgba(0,0,0,0.5)",
      fontFamily: HEAD_FONT,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.1,
      color,
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

/** small brand pill */
export const Brand: React.FC<{ x?: number; y?: number; right?: boolean }> = ({ x = 36, y = 34, right }) => (
  <div
    style={{
      position: "absolute",
      [right ? "right" : "left"]: x,
      top: y,
      display: "flex",
      alignItems: "center",
      gap: 14,
      padding: "8px 26px 12px 14px",
      background: "rgba(19,8,28,0.82)",
      border: "3px solid rgba(255,255,255,0.9)",
      borderRadius: 60,
      fontFamily: HEAD_FONT,
      fontWeight: 800,
      fontSize: 40,
      color: C.yellow,
      lineHeight: 1.1,
    }}
  >
    <svg width={44} height={44} viewBox="0 0 44 44">
      <circle cx={22} cy={22} r={21} fill={C.red} stroke="#fff" strokeWidth={3} />
      <path d="M17 12 L33 22 L17 32 Z" fill="#fff" />
    </svg>
    সেই বিকালটা
  </div>
);

export const Vignette: React.FC<{ strength?: number; left?: number; bottom?: number; top?: number }> = ({ strength = 0.6, left = 0, bottom = 0, top = 0 }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(8,2,16,${strength}) 100%)` }} />
    {left > 0 && <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, rgba(8,2,16,${left}) 0%, rgba(8,2,16,${left * 0.55}) 32%, rgba(8,2,16,0) 62%)` }} />}
    {top > 0 && <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(8,2,16,${top}) 0%, rgba(8,2,16,${top * 0.5}) 22%, rgba(8,2,16,0) 48%)` }} />}
    {bottom > 0 && <div style={{ position: "absolute", inset: 0, background: `linear-gradient(0deg, rgba(8,2,16,${bottom}) 0%, rgba(8,2,16,${bottom * 0.5}) 24%, rgba(8,2,16,0) 52%)` }} />}
  </>
);

/** colour glow that lifts the subject (soft-light / screen) */
export const Glow: React.FC<{ x: number; y: number; r: number; color: string; opacity?: number; blend?: React.CSSProperties["mixBlendMode"] }> = ({ x, y, r, color, opacity = 0.7, blend = "soft-light" }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, rgba(0,0,0,0) 68%)`, opacity, mixBlendMode: blend }} />
);

const marker = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** hand-drawn marker ellipse */
export const Scribble: React.FC<{ cx: number; cy: number; rx: number; ry: number; color?: string; w?: number; rot?: number }> = ({ cx, cy, rx, ry, color = C.red, w = 14, rot = -6 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible", filter: "drop-shadow(0 6px 0 rgba(10,2,18,0.7))" }}>
    <g transform={`rotate(${rot} ${cx} ${cy})`}>
      <path
        d={`M ${cx - rx} ${cy + 6} C ${cx - rx} ${cy - ry * 1.15}, ${cx + rx * 0.95} ${cy - ry * 1.2}, ${cx + rx} ${cy - 4} C ${cx + rx * 1.02} ${cy + ry * 1.2}, ${cx - rx * 0.9} ${cy + ry * 1.18}, ${cx - rx * 0.88} ${cy - ry * 0.35}`}
        stroke="#13081c"
        strokeWidth={w + 8}
        {...marker}
      />
      <path
        d={`M ${cx - rx} ${cy + 6} C ${cx - rx} ${cy - ry * 1.15}, ${cx + rx * 0.95} ${cy - ry * 1.2}, ${cx + rx} ${cy - 4} C ${cx + rx * 1.02} ${cy + ry * 1.2}, ${cx - rx * 0.9} ${cy + ry * 1.18}, ${cx - rx * 0.88} ${cy - ry * 0.35}`}
        stroke={color}
        strokeWidth={w}
        {...marker}
      />
    </g>
  </svg>
);

/** curved marker arrow from (x1,y1) to (x2,y2) */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; bend?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, bend = 120, color = C.yellow, w = 18 }) => {
  const mx = (x1 + x2) / 2 - ((y2 - y1) / Math.hypot(x2 - x1, y2 - y1)) * bend;
  const my = (y1 + y2) / 2 + ((x2 - x1) / Math.hypot(x2 - x1, y2 - y1)) * bend;
  const ang = Math.atan2(y2 - my, x2 - mx);
  const hl = 70;
  const a1 = { x: x2 - Math.cos(ang - 0.5) * hl, y: y2 - Math.sin(ang - 0.5) * hl };
  const a2 = { x: x2 - Math.cos(ang + 0.5) * hl, y: y2 - Math.sin(ang + 0.5) * hl };
  const d = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
  const head = `M ${a1.x} ${a1.y} L ${x2} ${y2} L ${a2.x} ${a2.y}`;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}>
      <g stroke="#13081c" strokeWidth={w + 10} {...marker} transform="translate(0 7)" opacity={0.85}>
        <path d={d} />
        <path d={head} />
      </g>
      <g stroke="#13081c" strokeWidth={w + 10} {...marker}>
        <path d={d} />
        <path d={head} />
      </g>
      <g stroke={color} strokeWidth={w} {...marker}>
        <path d={d} />
        <path d={head} />
      </g>
    </svg>
  );
};

/** spiky starburst behind a word */
export const Burst: React.FC<{ cx: number; cy: number; r: number; spikes?: number; fill?: string; rot?: number }> = ({ cx, cy, r, spikes = 16, fill = C.red, rot = 0 }) => {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 + (rot * Math.PI) / 180;
    const rr = i % 2 ? r * 0.8 : r;
    pts.push(`${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`);
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "drop-shadow(0 10px 0 rgba(10,2,18,0.8))" }}>
      <polygon points={pts.join(" ")} fill={fill} stroke="#fff" strokeWidth={9} strokeLinejoin="round" />
    </svg>
  );
};

export const Stage: React.FC<{ children: React.ReactNode; filter?: string; bg?: string }> = ({ children, filter, bg = "#120d1c" }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: bg }}>
    <div style={{ position: "absolute", inset: 0, filter: filter ?? "saturate(1.3) contrast(1.1) brightness(1.04)" }}>{children}</div>
  </div>
);
