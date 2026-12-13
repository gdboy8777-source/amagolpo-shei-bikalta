import React from "react";
import { interpolate, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { FONT } from "../engine/fonts";

// Full-frame story cut-aways (1920×1080). Each gets `t` (0..1 progress through its window) and `f` (local frame).
export type InsertProps = { t: number; f: number };
const INK = "#2b1d33";
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => Easing.inOut(Easing.cubic)(clamp01(v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

const Frame: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#120d1c" }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, background: bg }}>
    {children}
  </svg>
);

const Water: React.FC<{ y: number; f: number; top: string; bottom: string; id: string; shine?: string }> = ({ y, f, top, bottom, id, shine = "#e8f6fb" }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect x={-50} y={y} width={2020} height={1200 - y} fill={`url(#${id})`} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M ${-100 + ((i * 370 + f * (1 + i * 0.2)) % 2100)},${y + 30 + i * 36} q 40,-12 80,0 t 80,0 t 80,0`} stroke={shine} strokeWidth={4} fill="none" opacity={0.45} />
    ))}
  </g>
);

// ───────── 1. bamboo poles vs. the river (p14–15) ─────────
export const PolesInsert: React.FC<InsertProps> = ({ t, f }) => {
  const water = 640 - ease(t) * 60 + Math.sin(f / 18) * 5; // surface climbs the bank
  const bankEdge = 1100 - ease(t) * 260; // the bank is eaten back
  const pole = (x: number, h: number, key: string, appear: number) => {
    const grow = ease(seg(t, appear, appear + 0.12));
    return (
      <g key={key} opacity={grow > 0 ? 1 : 0} transform={`translate(${x},${700 - (1 - grow) * 80})`}>
        <path d={`M 0,0 l 6,${-h}`} stroke="#8aa04a" strokeWidth={22} strokeLinecap="round" />
        <path d={`M 0,0 l 6,${-h}`} stroke={INK} strokeWidth={4} opacity={0.5} />
        {[0.3, 0.6].map((u) => (
          <rect key={u} x={-14 + 6 * u} y={-h * u - 4} width={28} height={8} rx={3} fill="#5f7a2c" stroke={INK} strokeWidth={3} />
        ))}
      </g>
    );
  };
  return (
    <Frame>
      <defs>
        <linearGradient id="po-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c6aa8" />
          <stop offset="1" stopColor="#f2b27a" />
        </linearGradient>
      </defs>
      <rect width={1920} height={760} fill="url(#po-sky)" />
      <circle cx={1500} cy={520} r={90} fill="#ffe3a0" opacity={0.95} />
      <Water y={water} f={f} top="#6f8fb5" bottom="#2f4a6f" id="po-w" shine="#ffe0b0" />
      {/* the bank: it shrinks as the river bites */}
      <path d={`M -50,700 L ${bankEdge},700 Q ${bankEdge + 40},760 ${bankEdge - 20},1100 L -50,1100 Z`} fill="#8a6a43" stroke={INK} strokeWidth={6} />
      <path d={`M -50,700 L ${bankEdge},700`} stroke="#6b8f3a" strokeWidth={18} />
      {Array.from({ length: 14 }).map((_, i) => (
        <path key={i} d={`M ${40 + i * 70},${706 + (i % 3) * 3} l -8,-26 M ${40 + i * 70},706 l 6,-30`} stroke="#5f8a3a" strokeWidth={5} />
      ))}
      {pole(bankEdge - 190, 300, "p1", 0.0)}
      {pole(bankEdge - 90, 300, "p2", 0.55)}
      {/* lapping foam at the pole feet */}
      <ellipse cx={bankEdge - 190} cy={water + 14} rx={60} ry={10} fill="#fff" opacity={0.5 + Math.sin(f / 6) * 0.15} />
      {/* Abba's silhouette at the edge, hands on hips */}
      <g transform={`translate(${bankEdge - 330},700)`} fill="#2b1d33">
        <ellipse cx={0} cy={-300} rx={30} ry={34} />
        <path d="M -34,-262 Q 0,-290 34,-262 L 44,-110 L 24,-110 L 20,0 L -20,0 L -24,-110 L -44,-110 Z" />
        <path d="M -34,-250 L -70,-190 L -40,-170 Z M 34,-250 L 70,-190 L 40,-170 Z" />
      </g>
    </Frame>
  );
};

// ───────── 2. the neighbour's house slides into the river (p19) ─────────
export const CollapseInsert: React.FC<InsertProps> = ({ t, f }) => {
  const crack = seg(t, 0.15, 0.4);
  const slide = ease(seg(t, 0.42, 0.78));
  const shake = t > 0.4 && t < 0.85 ? Math.sin(f * 2.1) * 6 * (1 - seg(t, 0.4, 0.85)) : 0;
  const splash = seg(t, 0.62, 0.95);
  const drop = slide * 330;
  const tilt = slide * 28;
  return (
    <Frame bg="#0b1030">
      <defs>
        <linearGradient id="co-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1030" />
          <stop offset="1" stopColor="#3b3f78" />
        </linearGradient>
        <radialGradient id="co-moon">
          <stop offset="0" stopColor="#fff6d0" stopOpacity={0.5} />
          <stop offset="1" stopColor="#fff6d0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`translate(${shake},${shake * 0.6})`}>
        <rect width={1920} height={800} fill="url(#co-sky)" />
        <circle cx={1450} cy={190} r={260} fill="url(#co-moon)" />
        <circle cx={1450} cy={190} r={60} fill="#fff6d0" />
        {Array.from({ length: 30 }).map((_, i) => (
          <circle key={i} cx={(i * 211) % 1900} cy={(i * 97) % 380} r={2 + (i % 3)} fill="#fff" opacity={0.5 + 0.4 * Math.sin(f / 9 + i)} />
        ))}
        <Water y={700} f={f} top="#1d2c5a" bottom="#0a1030" id="co-w" shine="#8fa8e8" />
        {/* the bank */}
        <path d="M -50,640 L 900,640 Q 940,700 880,1100 L -50,1100 Z" fill="#4a3a30" stroke={INK} strokeWidth={6} />
        <path d="M -50,640 L 900,640" stroke="#3f5f3a" strokeWidth={16} />
        {/* our home (still standing), a lit window */}
        <g transform="translate(180,640)">
          <rect x={0} y={-190} width={260} height={190} fill="#8a6a43" stroke={INK} strokeWidth={6} />
          <path d="M -20,-190 L 130,-270 L 280,-190 Z" fill="#8d8680" stroke={INK} strokeWidth={6} />
          <rect x={90} y={-130} width={70} height={60} fill="#ffd98a" stroke={INK} strokeWidth={5} />
        </g>
        {/* a crack opens in the ground */}
        <path d={`M 700,640 l ${40 * crack},${14 * crack} l ${-20 * crack},${28 * crack} l ${46 * crack},${20 * crack}`} stroke="#0b0a12" strokeWidth={10} fill="none" />
        {/* neighbour's house on the lip */}
        <g transform={`translate(${760 + slide * 80},${640 + drop}) rotate(${tilt} 80 0)`}>
          <rect x={0} y={-180} width={240} height={180} fill="#9a7a50" stroke={INK} strokeWidth={6} />
          <path d="M -20,-180 L 120,-260 L 260,-180 Z" fill="#a8a29a" stroke={INK} strokeWidth={6} />
          <rect x={90} y={-120} width={60} height={120} fill="#5b3a2b" stroke={INK} strokeWidth={5} />
        </g>
        {/* the splash */}
        {splash > 0 && (
          <g opacity={1 - seg(splash, 0.7, 1)}>
            {Array.from({ length: 16 }).map((_, i) => {
              const a = -Math.PI * (0.1 + (i / 16) * 0.8);
              const r = 60 + splash * (160 + (i % 4) * 50);
              return <circle key={i} cx={1000 + Math.cos(a) * r * 1.2} cy={980 + Math.sin(a) * r * 1.1} r={14 - (i % 3) * 3} fill="#cfe3ff" opacity={0.8} />;
            })}
          </g>
        )}
        {/* dust and falling earth */}
        {slide > 0.05 &&
          Array.from({ length: 10 }).map((_, i) => (
            <circle key={i} cx={880 + noise2D("d", i, 0) * 60} cy={680 + ((f * 6 + i * 70) % 340)} r={5 + (i % 3) * 3} fill="#6b5a48" />
          ))}
      </g>
    </Frame>
  );
};

// ───────── 3. the Eid photograph (p116–117) ─────────
const Kid: React.FC<{ x: number; h: number; shirt: string; cap?: boolean }> = ({ x, h, shirt, cap }) => (
  <g transform={`translate(${x},0)`}>
    <ellipse cx={0} cy={-h} rx={h * 0.14} ry={h * 0.16} fill="#c68e5f" stroke={INK} strokeWidth={4} />
    <path d={`M ${-h * 0.15},${-h * 1.05} Q 0,${-h * 1.28} ${h * 0.15},${-h * 1.05} Z`} fill="#1d1520" stroke={INK} strokeWidth={3} />
    {cap && <path d={`M ${-h * 0.16},${-h * 1.12} Q 0,${-h * 1.34} ${h * 0.16},${-h * 1.12} Z`} fill="#fffaf0" stroke={INK} strokeWidth={3} />}
    <path d={`M ${-h * 0.2},${-h * 0.82} L ${h * 0.2},${-h * 0.82} L ${h * 0.24},${-h * 0.32} L ${-h * 0.24},${-h * 0.32} Z`} fill={shirt} stroke={INK} strokeWidth={4} />
    <rect x={-h * 0.14} y={-h * 0.32} width={h * 0.1} height={h * 0.32} fill="#f4efe4" stroke={INK} strokeWidth={3} />
    <rect x={h * 0.04} y={-h * 0.32} width={h * 0.1} height={h * 0.32} fill="#f4efe4" stroke={INK} strokeWidth={3} />
    <circle cx={-h * 0.05} cy={-h * 1.0} r={3} fill={INK} />
    <circle cx={h * 0.05} cy={-h * 1.0} r={3} fill={INK} />
    <path d={`M ${-h * 0.05},${-h * 0.93} q ${h * 0.05},${h * 0.04} ${h * 0.1},0`} stroke={INK} strokeWidth={3} fill="none" />
  </g>
);
export const PhotoInsert: React.FC<InsertProps> = ({ t, f }) => {
  const slide = ease(seg(t, 0, 0.35));
  const lift = ease(seg(t, 0.55, 1));
  return (
    <Frame bg="#6b4a35">
      <rect width={1920} height={1080} fill="#7a5640" />
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M 0,${i * 95} H 1920`} stroke={INK} strokeOpacity={0.12} strokeWidth={4} />
      ))}
      <g transform={`translate(${1500 - slide * 540 - lift * 120},${520 - lift * 40}) rotate(${-8 + slide * 5}) scale(${1 + lift * 0.28})`}>
        <rect x={-320} y={-260} width={640} height={520} fill="#fffaf0" stroke={INK} strokeWidth={6} />
        <rect x={-290} y={-232} width={580} height={420} fill="#e9c98a" />
        <rect x={-290} y={100} width={580} height={88} fill="#9aa86a" />
        <g transform="translate(0,170)">
          <Kid x={-80} h={310} shirt="#2f7f7a" cap />
          <Kid x={90} h={230} shirt="#e3a83b" />
        </g>
        <text x={0} y={238} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={34} fill="#6b4a35">ঈদ</text>
        <rect x={-290} y={-232} width={580} height={420} fill="none" stroke={INK} strokeWidth={3} opacity={0.4} />
      </g>
      {/* a policeman's hand pulling it in */}
      <g transform={`translate(${1000 + lift * 100},${860 - lift * 60})`} opacity={seg(t, 0.4, 0.55)}>
        <path d="M 0,0 q 60,-30 140,-10 l 40,40 l -150,20 z" fill="#b5a26a" stroke={INK} strokeWidth={5} />
        <path d="M 10,-4 q -10,-30 20,-40 l 40,10" fill="#d8a678" stroke={INK} strokeWidth={5} />
      </g>
      <text x={120} y={150} fontFamily={FONT} fontWeight={700} fontSize={54} fill="#fff3df" opacity={0.9}>ঈদের ছবি</text>
      <circle cx={170} cy={1000} r={0} />
      <g opacity={0.15 + 0.05 * Math.sin(f / 8)}>
        <rect width={1920} height={1080} fill="#ffd98a" />
      </g>
    </Frame>
  );
};

// ───────── 4. the notebook (p152–154) ─────────
export const NotebookInsert: React.FC<InsertProps> = ({ t, f }) => {
  const draw = (a: number, b: number) => seg(t, a, b);
  const path = (d: string, a: number, b: number, color: string, w = 9) => (
    <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(a, b)} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
  const sway = Math.sin(f / 30) * 0.4;
  return (
    <Frame bg="#3b2a26">
      <rect width={1920} height={1080} fill="#4a3530" />
      <g transform={`translate(960,540) rotate(${-1.6 + sway}) scale(${1 + t * 0.06})`}>
        <rect x={-640} y={-450} width={1280} height={900} rx={14} fill="#00000040" transform="translate(16,20)" />
        <rect x={-640} y={-450} width={1280} height={900} rx={10} fill="#f6efe0" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 13 }).map((_, i) => (
          <path key={i} d={`M -640,${-340 + i * 68} H 640`} stroke="#9ab3d6" strokeWidth={3} opacity={0.7} />
        ))}
        <path d="M -540,-450 V 450" stroke="#e08a8a" strokeWidth={4} />
        {Array.from({ length: 9 }).map((_, i) => (
          <circle key={i} cx={-610} cy={-380 + i * 96} r={12} fill="#4a3530" />
        ))}
        {/* the child's drawing: tin house, mango tree, river */}
        <g transform="translate(-60,20)">
          {path("M -300,160 V -20 H -60 V 160 Z", 0.05, 0.28, "#2d4a8f")}
          {path("M -330,-20 L -180,-120 L -30,-20 Z", 0.22, 0.36, "#c9573b")}
          {path("M -210,160 V 70 H -150 V 160", 0.3, 0.4, "#2d4a8f")}
          {path("M 150,160 V 20", 0.38, 0.46, "#6b4a35", 14)}
          {path("M 70,40 Q 40,-60 110,-100 Q 140,-170 230,-120 Q 300,-90 250,0 Q 240,50 150,40 Q 110,60 70,40 Z", 0.44, 0.62, "#3f8a3a")}
          {path("M 330,-20 q 14,26 0,44 q -22,-12 0,-44", 0.6, 0.66, "#e3a83b", 6)}
          {path("M -420,230 q 60,-40 120,0 t 120,0 t 120,0 t 120,0 t 120,0 t 120,0 t 120,0", 0.58, 0.8, "#2f9ad0", 11)}
          {path("M -420,280 q 60,-40 120,0 t 120,0 t 120,0 t 120,0 t 120,0 t 120,0 t 120,0", 0.68, 0.9, "#2f9ad0", 11)}
        </g>
        {/* crooked handwriting */}
        <g opacity={draw(0.78, 0.95)} transform="translate(-300,-215)">
          {[..."আমাগো বাড়ি"].map((ch, i) => (
            <text key={i} x={i * 50} y={Math.sin(i * 1.7) * 8} fontFamily={FONT} fontWeight={700} fontSize={78 - (i % 3) * 6} fill="#2d4a8f" transform={`rotate(${Math.sin(i * 2.1) * 9} ${i * 50} 0)`}>
              {ch}
            </text>
          ))}
        </g>
      </g>
      <rect width={1920} height={1080} fill="#ffd98a" opacity={0.07} />
    </Frame>
  );
};

// ───────── 5. dirt drawing with a stick (p7) ─────────
export const DirtDrawingInsert: React.FC<InsertProps> = ({ t, f }) => {
  const d = (a: number, b: number) => seg(t, a, b);
  const line = (dd: string, a: number, b: number, w = 12) => (
    <path d={dd} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d(a, b)} stroke="#5a3d2b" strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  );
  const tip = { x: 300 + d(0, 0.9) * 1100, y: 600 - Math.sin(d(0, 0.9) * 12) * 80 };
  return (
    <Frame bg="#b78d5f">
      <rect width={1920} height={1080} fill="#c19a69" />
      {Array.from({ length: 70 }).map((_, i) => (
        <circle key={i} cx={(i * 317) % 1920} cy={(i * 191) % 1080} r={3 + (i % 4) * 2} fill="#a27a4f" opacity={0.7} />
      ))}
      <g>
        {line("M 300,700 V 520 H 620 V 700 Z", 0, 0.2)}
        {line("M 270,520 L 460,400 L 650,520", 0.18, 0.3)}
        {line("M 700,720 V 440", 0.28, 0.34, 16)}
        {line("M 620,470 Q 600,350 700,330 Q 760,280 830,340 Q 890,420 790,470", 0.32, 0.5)}
        {line("M 1000,500 q 60,-50 120,0 t 120,0 t 120,0 t 120,0 t 120,0", 0.5, 0.72, 13)}
        {line("M 1000,570 q 60,-50 120,0 t 120,0 t 120,0 t 120,0 t 120,0", 0.62, 0.88, 13)}
      </g>
      {/* stick + small hand */}
      <g transform={`translate(${tip.x},${tip.y}) rotate(-28)`}>
        <rect x={-10} y={-420} width={20} height={430} rx={9} fill="#7a5a3a" stroke={INK} strokeWidth={4} />
        <path d="M -60,-400 q 20,-90 90,-70 l 40,50 q -40,50 -130,20 z" fill="#c68e5f" stroke={INK} strokeWidth={5} />
      </g>
      {/* paper boat afloat in the puddle */}
      <g transform={`translate(${1500 + Math.sin(f / 20) * 14},${860 + Math.sin(f / 15) * 4})`} opacity={d(0.6, 0.8)}>
        <ellipse cx={0} cy={26} rx={190} ry={36} fill="#8ab8d0" stroke={INK} strokeWidth={4} />
        <path d="M -90,0 L 90,0 L 56,40 L -56,40 Z" fill="#fffaf0" stroke={INK} strokeWidth={5} />
        <path d="M -20,0 L 0,-70 L 40,0 Z" fill="#f2e8d4" stroke={INK} strokeWidth={5} />
      </g>
    </Frame>
  );
};

// ───────── 6. the blue school bag and books (p149–150) ─────────
export const BagInsert: React.FC<InsertProps> = ({ t, f }) => (
  <Frame bg="#1c1428">
    <defs>
      <radialGradient id="bg-glow" cx="0.5" cy="0.45" r="0.6">
        <stop offset="0" stopColor="#ffd98a" stopOpacity={0.55 + Math.sin(f / 7) * 0.04} />
        <stop offset="1" stopColor="#1c1428" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={1920} height={1080} fill="#2a1f3a" />
    <rect width={1920} height={1080} fill="url(#bg-glow)" />
    <rect x={0} y={800} width={1920} height={280} fill="#4a3a30" stroke={INK} strokeWidth={6} />
    <g transform={`translate(960,${620 - ease(seg(t, 0, 0.3)) * 10}) scale(${1.15 + t * 0.12})`}>
      {/* books */}
      <rect x={-420} y={150} width={300} height={40} fill="#d9503f" stroke={INK} strokeWidth={5} />
      <rect x={-400} y={110} width={280} height={40} fill="#e3a83b" stroke={INK} strokeWidth={5} />
      <rect x={-440} y={70} width={290} height={40} fill="#3b6ea5" stroke={INK} strokeWidth={5} />
      {/* the bag */}
      <rect x={-130} y={-190} width={300} height={380} rx={60} fill="#2f6fd0" stroke={INK} strokeWidth={7} />
      <rect x={-80} y={-40} width={200} height={130} rx={26} fill="#5b92e6" stroke={INK} strokeWidth={6} />
      <path d="M -130,-90 Q -200,0 -130,150" fill="none" stroke={INK} strokeWidth={7} />
      <path d="M -40,-190 q 40,-80 80,0" fill="none" stroke={INK} strokeWidth={9} />
      <path d="M 10,-100 H 90" stroke="#fff" strokeWidth={6} opacity={0.5} />
      {/* dust motes */}
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={-300 + ((i * 97 + f * 0.6) % 700)} cy={-250 + ((i * 53 - f * 0.4 + 1000) % 480)} r={3} fill="#ffe9b0" opacity={0.6} />
      ))}
    </g>
  </Frame>
);

// ───────── 7. the river takes the house, the city takes the boy (p155–157) ─────────
export const RiverTakesInsert: React.FC<InsertProps> = ({ t, f }) => {
  const w = 760 - ease(seg(t, 0.05, 0.5)) * 230;
  const city = ease(seg(t, 0.55, 0.95));
  return (
    <Frame bg="#1d2440">
      <defs>
        <linearGradient id="rt-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#53467a" />
          <stop offset="1" stopColor="#f0a870" />
        </linearGradient>
      </defs>
      <rect width={1920} height={800} fill="url(#rt-sky)" />
      {/* homestead with mango tree + tin house */}
      <g opacity={1 - city}>
        <rect x={-50} y={700} width={2020} height={400} fill="#6b5a3a" />
        <g transform="translate(560,700)">
          <rect x={0} y={-200} width={300} height={200} fill="#8a6a43" stroke={INK} strokeWidth={6} />
          <path d="M -24,-200 L 150,-290 L 324,-200 Z" fill="#8d8680" stroke={INK} strokeWidth={6} />
          <rect x={120} y={-130} width={64} height={130} fill="#5b3a2b" stroke={INK} strokeWidth={5} />
        </g>
        <g transform="translate(1000,700)">
          <rect x={-18} y={-240} width={36} height={240} fill="#6b4a35" stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={-300} rx={150} ry={110} fill="#3f7a3a" stroke={INK} strokeWidth={5} />
        </g>
        <Water y={w} f={f} top="#6f8fb5" bottom="#2f4a6f" id="rt-w" />
      </g>
      {/* the city rising: skyline + a small boy with a blue bag */}
      <g opacity={city} transform={`translate(0,${(1 - city) * 120})`}>
        <rect x={-50} y={0} width={2020} height={1100} fill="#241c3a" />
        {Array.from({ length: 16 }).map((_, i) => {
          const h = 260 + ((i * 97) % 380);
          return (
            <g key={i}>
              <rect x={i * 124 - 20} y={860 - h} width={108} height={h} fill={i % 2 ? "#3a2f58" : "#2f2650"} stroke={INK} strokeWidth={4} />
              {Array.from({ length: 6 }).map((_, k) => (
                <rect key={k} x={i * 124 + (k % 2) * 42} y={880 - h + Math.floor(k / 2) * 70} width={26} height={34} fill={(i + k) % 3 === 0 ? "#ffd98a" : "#4a3f72"} />
              ))}
            </g>
          );
        })}
        <rect x={-50} y={860} width={2020} height={220} fill="#2b2338" stroke={INK} strokeWidth={5} />
        <g transform={`translate(${1500 - city * 380},860)`} fill="#0e0a18">
          <ellipse cx={0} cy={-170} rx={20} ry={22} />
          <path d="M -22,-148 L 22,-148 L 26,-70 L 14,-70 L 12,0 L -12,0 L -14,-70 L -26,-70 Z" />
          <rect x={14} y={-146} width={34} height={56} rx={10} fill="#2f6fd0" />
        </g>
      </g>
    </Frame>
  );
};

// ───────── 8. closing question card (p206–207) ─────────
export const EndCardInsert: React.FC<InsertProps> = ({ t, f }) => {
  const a = ease(seg(t, 0.02, 0.18));
  return (
    <Frame bg="#101733">
      <defs>
        <linearGradient id="ec-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f1636" />
          <stop offset="1" stopColor="#3a3f7a" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#ec-sky)" opacity={a} />
      <g opacity={a}>
        {Array.from({ length: 40 }).map((_, i) => (
          <circle key={i} cx={(i * 263) % 1920} cy={(i * 131) % 600} r={1.6 + (i % 3)} fill="#fff" opacity={0.4 + 0.4 * Math.sin(f / 14 + i)} />
        ))}
        <Water y={760} f={f} top="#2d3a78" bottom="#101733" id="ec-w" shine="#a8b8ff" />
        <g transform={`translate(${300 + ((f * 1.2) % 1500)},${815 + Math.sin(f / 18) * 6})`}>
          <path d="M -70,0 L 70,0 L 44,34 L -44,34 Z" fill="#fffaf0" stroke={INK} strokeWidth={4} />
          <path d="M -16,0 L 0,-54 L 34,0 Z" fill="#f2e8d4" stroke={INK} strokeWidth={4} />
        </g>
      </g>
      <g opacity={ease(seg(t, 0.12, 0.3))}>
        <text x={960} y={330} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={66} fill="#fff3df">আপনার জীবনে এমন কেউ আছে,</text>
        <text x={960} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={66} fill="#fff3df">যে একদিন আপনার হাত ধইরা কোথাও যাওয়ার কথা কইছিল,</text>
        <text x={960} y={510} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={66} fill="#e3a83b">কিন্তু আর কোনোদিন ফিরা আসে নাই?</text>
      </g>
    </Frame>
  );
};

// ───────── title and outro cards (overlays, not inserts) ─────────
export const TitleCard: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const o = interpolate(f, [0, 14, dur - 20, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 90, bottom: 110, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, fontFamily: FONT }}>
      <div style={{ fontSize: 100, fontWeight: 700, color: "#fff3df", textShadow: "0 4px 0 #2b1d33, 0 0 24px rgba(0,0,0,0.5)", lineHeight: 1.1 }}>সেই বিকালটা</div>
      <div style={{ marginTop: 6, fontSize: 36, fontWeight: 600, color: "#e3a83b", textShadow: "0 3px 0 #2b1d33" }}>আমাগোল্প</div>
    </div>
  );
};

export const OutroCard: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const o = interpolate(f, [0, 20, dur - 20, dur], [0, 1, 1, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", inset: 0, background: "#0d0a16", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: o, fontFamily: FONT }}>
      <div style={{ fontSize: 120, fontWeight: 700, color: "#fff3df" }}>আমাগোল্প</div>
      <div style={{ marginTop: 12, fontSize: 36, color: "#e3a83b", fontWeight: 600 }}>গল্প শুনতে থাকুন</div>
    </div>
  );
};
