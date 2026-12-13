import React from "react";
import type { SceneDef, SceneCtx } from "../types";
import { Bench, Cot, Counter, INK, Sign, TinRoof } from "../furniture";
import { courtyard } from "./courtyard";
import { lane } from "./lane";

// ─────────────────────────────────────────────────────────────────────────────
//  Amagolpo — story-specific scene variants built on the style foundation.
// ─────────────────────────────────────────────────────────────────────────────

const night = (id: string, a = 0.5) => (
  <g pointerEvents="none" data-id={id}>
    <rect x={-400} y={-300} width={2720} height={1700} fill={`rgba(18,28,78,${a})`} style={{ mixBlendMode: "multiply" }} />
    <rect x={-400} y={-300} width={2720} height={1700} fill={`rgba(8,10,40,${a * 0.35})`} />
  </g>
);

// ───────── village: the courtyard + a mango tree, a bamboo grove, the river and Abba's boat ─────────
const VillageExtras: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {/* the big river behind the homestead */}
    <rect x={740} y={612} width={1180} height={70} fill="#7fb3c9" stroke={INK} strokeWidth={4} />
    <path d="M 760,640 q 40,-10 80,0 t 80,0 t 80,0 t 80,0 t 80,0 t 80,0 t 80,0 t 80,0 t 80,0 t 80,0" stroke="#e8f6fb" strokeWidth={4} fill="none" opacity={0.8} transform={`translate(${Math.sin(f / 40) * 12},0)`} />
    <path d="M 1300,652 q 60,22 150,12 l -20,-26 q -60,10 -130,14 z" fill="#8a5a38" stroke={INK} strokeWidth={4} />
    <path d="M 1380,640 l 8,-46" stroke={INK} strokeWidth={4} />
    {/* bamboo grove */}
    {[790, 830, 880, 930, 975].map((x, i) => (
      <g key={x} transform={`rotate(${Math.sin(f / 50 + i) * 1.6} ${x} 700)`}>
        <path d={`M ${x},700 q ${i % 2 ? 14 : -14},-200 ${i % 2 ? 40 : -30},-380`} stroke="#6a8f3a" strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d={`M ${x},700 q ${i % 2 ? 14 : -14},-200 ${i % 2 ? 40 : -30},-380`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.45} />
        {[0.3, 0.5, 0.7, 0.88].map((u, k) => (
          <path key={k} d={`M ${x + (i % 2 ? 14 : -14) * u * 1.5},${700 - u * 380} l ${k % 2 ? 56 : -56},-18 l ${k % 2 ? -8 : 8},22 z`} fill="#7fa845" stroke={INK} strokeWidth={2.5} />
        ))}
      </g>
    ))}
    {/* the mango tree the little brother loves */}
    <g transform="translate(1130,690)">
      <path d="M -26,0 q 6,-120 -8,-220 l 64,0 q -14,100 -6,220 z" fill="#6b4a35" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${Math.sin(f / 60) * 0.8} 0 -220)`}>
        <ellipse cx={-10} cy={-330} rx={190} ry={140} fill="#3f7a3a" stroke={INK} strokeWidth={5} />
        <ellipse cx={-110} cy={-280} rx={110} ry={86} fill="#4f8a4a" stroke={INK} strokeWidth={4} />
        <ellipse cx={100} cy={-300} rx={120} ry={92} fill="#4f8a4a" stroke={INK} strokeWidth={4} />
        <ellipse cx={-20} cy={-390} rx={110} ry={80} fill="#5e9a52" stroke={INK} strokeWidth={4} />
        {[[-80, -250], [40, -270], [110, -330], [-30, -340]].map(([x, y], i) => (
          <path key={i} d={`M ${x},${y} q 10,26 0,40 q -14,-10 0,-40 z`} fill="#e3b53b" stroke={INK} strokeWidth={2.5} />
        ))}
      </g>
    </g>
  </g>
);

const villageBack: SceneDef["Back"] = ({ ctx }) => (
  <g>
    <courtyard.Back ctx={ctx} />
    <VillageExtras f={ctx.f} />
  </g>
);

export const village: SceneDef = { ...courtyard, id: "village", name: "নদীপাড়ের বাড়ি", en: "Home by the river", Back: villageBack, grade: { warm: "rgba(255,226,150,0.12)", dark: 0.18 } };

const lantern = (x: number, y: number, f: number) => (
  <g>
    <radialGradient id="lant-g">
      <stop offset="0" stopColor="#ffd98a" stopOpacity={0.55 + Math.sin(f / 5) * 0.05} />
      <stop offset="1" stopColor="#ffd98a" stopOpacity={0} />
    </radialGradient>
    <circle cx={x} cy={y} r={420} fill="url(#lant-g)" style={{ mixBlendMode: "screen" }} />
  </g>
);

export const villageNight: SceneDef = {
  ...village,
  id: "village-night",
  name: "ভাঙনের রাত",
  time: "রাত",
  Overlay: ({ ctx }: { ctx: SceneCtx }) => (
    <g>
      {night("vn", 0.58)}
      {lantern(640, 760, ctx.f)}
      <circle cx={1500} cy={150} r={54} fill="#f6efd0" opacity={0.9} />
    </g>
  ),
  grade: { warm: "rgba(120,140,255,0.08)", dark: 0.55 },
};

export const laneNight: SceneDef = {
  ...lane,
  id: "lane-night",
  name: "রাতের গলি",
  time: "রাত",
  Overlay: ({ ctx }: { ctx: SceneCtx }) => (
    <g>
      {night("ln", 0.55)}
      {lantern(1175, 640, ctx.f)}
    </g>
  ),
  grade: { warm: "rgba(255,200,120,0.06)", dark: 0.5 },
};

// ───────── railway station platform ─────────
const StationBack = (isNight: boolean): SceneDef["Back"] =>
  function Back({ ctx }) {
    const f = ctx.f;
    const tx = ((f * 9) % 3600) - 1300;
    return (
      <g>
        <defs>
          <linearGradient id={`st-sky-${isNight}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={isNight ? "#2b3563" : "#c4a6c4"} />
            <stop offset="1" stopColor={isNight ? "#6a5a8a" : "#f6cf9a"} />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1000} fill={`url(#st-sky-${isNight})`} />
        {[0, 130, 270, 420, 560, 720, 860, 1010, 1160, 1300, 1450, 1600, 1750].map((x, i) => (
          <rect key={x} x={x - 40} y={300 + ((i * 53) % 120)} width={120 + (i % 3) * 20} height={400} fill={isNight ? "#232a50" : "#b79bb0"} stroke={INK} strokeWidth={4} opacity={0.9} />
        ))}
        <rect x={-400} y={706} width={2720} height={10} fill="#5a4a52" stroke={INK} strokeWidth={3} />
        <g transform={`translate(${tx},0)`}>
          {Array.from({ length: 4 }).map((_, i) => (
            <g key={i} transform={`translate(${i * 520},0)`}>
              <rect x={0} y={520} width={500} height={188} rx={14} fill={["#3b6ea5", "#d9503f", "#2f7f7a", "#e3a83b"][i]} stroke={INK} strokeWidth={5} />
              {[30, 130, 230, 330].map((x) => (
                <rect key={x} x={x} y={554} width={72} height={64} rx={8} fill={isNight ? "#ffe9a8" : "#dff0f6"} stroke={INK} strokeWidth={4} />
              ))}
              <rect x={0} y={660} width={500} height={14} fill={INK} opacity={0.35} />
              <circle cx={90} cy={712} r={14} fill="#3a3a3f" stroke={INK} strokeWidth={3} />
              <circle cx={400} cy={712} r={14} fill="#3a3a3f" stroke={INK} strokeWidth={3} />
            </g>
          ))}
        </g>
        <rect x={-400} y={742} width={2720} height={340} fill="#bdb2a0" stroke={INK} strokeWidth={5} />
        <rect x={-400} y={742} width={2720} height={26} fill="#e3a83b" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 34 }).map((_, i) => (
          <path key={i} d={`M ${-300 + i * 90},770 l 0,300`} stroke={INK} strokeOpacity={0.08} strokeWidth={3} />
        ))}
        <TinRoof x={-100} y={170} w={2120} h={110} color="#8d8680" slope={20} />
        {[120, 700, 1300, 1860].map((x) => (
          <rect key={x} x={x} y={272} width={30} height={560} fill="#8a6a50" stroke={INK} strokeWidth={5} />
        ))}
        <Sign x={640} y={300} w={640} h={96} text="রেলস্টেশন" bg="#2f5f8a" fg="#fff3df" size={58} />
        <circle cx={1560} cy={340} r={46} fill="#fffaf0" stroke={INK} strokeWidth={6} />
        <path d={`M 1560,340 L 1560,306 M 1560,340 l ${22 * Math.cos(f / 300)},${22 * Math.sin(f / 300)}`} stroke={INK} strokeWidth={5} />
      </g>
    );
  };

const stationLayers: SceneDef["layers"] = () => [
  { key: "bench", y: 925, node: <Bench x={1330} y={925} w={330} h={88} /> },
  {
    key: "trolley",
    y: 900,
    node: (
      <g>
        <rect x={250} y={820} width={170} height={70} fill="#8a5a38" stroke={INK} strokeWidth={5} />
        <rect x={270} y={790} width={130} height={30} fill="#b88459" stroke={INK} strokeWidth={4} />
        <circle cx={280} cy={896} r={16} fill="#3a3a3f" stroke={INK} strokeWidth={4} />
        <circle cx={390} cy={896} r={16} fill="#3a3a3f" stroke={INK} strokeWidth={4} />
      </g>
    ),
  },
  { key: "stall", y: 850, node: <Counter x={1560} y={850} w={300} h={120} /> },
];

const stationBase: SceneDef = {
  id: "station",
  name: "রেলস্টেশন",
  en: "Railway station",
  blurb: "প্ল্যাটফর্ম, ছাউনি, দূরে চলমান ট্রেন",
  time: "বিকেল",
  floor: { y0: 870, y1: 1020, s0: 0.96, s1: 1.04 },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "plat-L", kind: "stand", x: 520, y: 960, face: 1, why: "প্ল্যাটফর্মের বাঁ দিকে দাঁড়িয়ে", roles: ["*"] },
    { id: "plat-C", kind: "stand", x: 900, y: 970, face: 1, why: "প্ল্যাটফর্মের মাঝখানে", roles: ["*"] },
    { id: "plat-R", kind: "stand", x: 1060, y: 960, face: -1, why: "প্ল্যাটফর্মের ডান দিকে", roles: ["*"] },
    { id: "bench", kind: "sit", x: 1330, y: 925, seatH: 88, face: -1, why: "বেঞ্চে বসে অপেক্ষা করছে", roles: ["*"] },
    { id: "shop", kind: "stand", x: 1560, y: 880, face: -1, counter: true, why: "ছোট দোকানের কাউন্টারের পেছনে", roles: ["*"] },
  ],
  blocked: [
    { x: 1405, y: 800, w: 310, h: 80 },
    { x: 240, y: 780, w: 190, h: 110 },
  ],
  points: { sky: { x: 960, y: 140 }, train: { x: 900, y: 600 } },
  entrances: { left: { x: -120, y: 960 }, right: { x: 2040, y: 960 } },
  Back: StationBack(false),
  layers: stationLayers,
  grade: { warm: "rgba(255,200,140,0.14)", dark: 0.25 },
};
export const station: SceneDef = stationBase;
export const stationNight: SceneDef = {
  ...stationBase,
  id: "station-night",
  time: "রাত",
  Back: StationBack(true),
  Overlay: () => night("sn", 0.45),
  grade: { warm: "rgba(255,200,140,0.06)", dark: 0.5 },
};

// ───────── thana (police station) ─────────
const thanaBack: SceneDef["Back"] = ({ ctx }) => (
  <g>
    <rect x={-400} y={-300} width={2720} height={1200} fill="#d8cdb0" />
    <rect x={-400} y={560} width={2720} height={400} fill="#c9bd9e" />
    <rect x={-400} y={866} width={2720} height={260} fill="#8d8579" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 24 }).map((_, i) => (
      <path key={i} d={`M ${-300 + i * 120},870 l ${i % 2 ? -30 : 30},200`} stroke={INK} strokeOpacity={0.12} strokeWidth={3} />
    ))}
    <rect x={-400} y={790} width={2720} height={80} fill="#7b6f5e" stroke={INK} strokeWidth={5} />
    <Sign x={760} y={110} w={420} h={110} text="থানা" bg="#1f3f6b" fg="#fff3df" size={74} />
    <path d="M 1580,150 V 540" stroke={INK} strokeWidth={9} />
    <rect x={1586} y={170} width={230} height={140} fill="#0f6b3a" stroke={INK} strokeWidth={5} transform={`skewY(${Math.sin(ctx.f / 20) * 2})`} />
    <circle cx={1688} cy={240} r={44} fill="#d9303a" />
    <rect x={160} y={190} width={420} height={300} fill="#a77d54" stroke={INK} strokeWidth={7} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <g key={i} transform={`translate(${190 + (i % 3) * 130},${215 + Math.floor(i / 3) * 135}) rotate(${(i % 3) * 2 - 2})`}>
        <rect width={108} height={118} fill="#fffaf0" stroke={INK} strokeWidth={3} />
        <circle cx={54} cy={44} r={20} fill="#e6bd92" stroke={INK} strokeWidth={3} />
        <rect x={14} y={78} width={80} height={8} fill="#d9503f" />
        <rect x={22} y={94} width={64} height={5} fill={INK} opacity={0.4} />
      </g>
    ))}
    <rect x={1150} y={190} width={300} height={260} fill="#bcd8e8" stroke={INK} strokeWidth={8} />
    <path d="M 1300,190 V 450 M 1150,320 H 1450" stroke={INK} strokeWidth={6} />
    <rect x={1150} y={450} width={300} height={14} fill="#a88259" stroke={INK} strokeWidth={4} />
    <g transform={`translate(960,70) rotate(${ctx.f * 14})`}>
      <ellipse cx={0} cy={0} rx={150} ry={8} fill="#6e6a64" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

const thanaLayers: SceneDef["layers"] = () => [
  {
    key: "desk",
    y: 880,
    node: (
      <g>
        <rect x={900} y={740} width={520} height={34} rx={6} fill="#6b4a35" stroke={INK} strokeWidth={6} />
        <rect x={920} y={774} width={480} height={110} fill="#7a5640" stroke={INK} strokeWidth={6} />
        <rect x={1140} y={800} width={110} height={60} fill="#5a3d2b" stroke={INK} strokeWidth={4} />
        <rect x={960} y={706} width={110} height={34} fill="#d6c8a8" stroke={INK} strokeWidth={4} />
        <rect x={1300} y={690} width={46} height={50} fill="#e3a83b" stroke={INK} strokeWidth={4} />
      </g>
    ),
  },
  { key: "bench", y: 940, node: <Bench x={330} y={940} w={380} h={88} /> },
];

export const thana: SceneDef = {
  id: "thana",
  name: "থানা",
  en: "Police station",
  blurb: "থানার ডেস্ক, রেজিস্টার, নিখোঁজ নোটিশ বোর্ড, জাতীয় পতাকা",
  time: "সকাল",
  floor: { y0: 876, y1: 1020, s0: 0.96, s1: 1.04 },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "desk", kind: "stand", x: 1160, y: 836, face: -1, counter: true, why: "ডেস্কের ওপাশে বসে সাধারণ ডায়েরি লিখছেন", roles: ["*"] },
    { id: "front-L", kind: "stand", x: 780, y: 950, face: 1, why: "ডেস্কের সামনে দাঁড়িয়ে অভিযোগ জানাচ্ছে", roles: ["*"] },
    { id: "front-M", kind: "stand", x: 640, y: 985, face: 1, why: "পাশে দাঁড়িয়ে আছে", roles: ["*"] },
    { id: "front-R", kind: "stand", x: 1540, y: 950, face: -1, why: "ডেস্কের ডান পাশে", roles: ["*"] },
    { id: "bench", kind: "sit", x: 330, y: 940, seatH: 88, face: 1, why: "অপেক্ষার বেঞ্চে বসে আছে", roles: ["*"] },
  ],
  blocked: [
    { x: 890, y: 700, w: 540, h: 190 },
    { x: 140, y: 850, w: 380, h: 90 },
  ],
  points: { desk: { x: 1100, y: 740 }, sky: { x: 960, y: 120 } },
  entrances: { left: { x: -120, y: 970 }, right: { x: 2040, y: 970 } },
  Back: thanaBack,
  layers: thanaLayers,
  grade: { warm: "rgba(255,236,190,0.1)", dark: 0.3 },
};

// ───────── the small back-room behind the hotel ─────────
const hotelBack = (withBag: boolean): SceneDef["Back"] =>
  function Back() {
    return (
      <g>
        <rect x={-400} y={-300} width={2720} height={1200} fill="#a88a64" />
        {Array.from({ length: 22 }).map((_, i) => (
          <path key={i} d={`M ${i * 90 - 40},-100 V 880`} stroke={INK} strokeOpacity={0.25} strokeWidth={4} />
        ))}
        <rect x={-400} y={866} width={2720} height={260} fill="#7b6a55" stroke={INK} strokeWidth={5} />
        <rect x={900} y={120} width={240} height={260} fill="#2b3a52" stroke={INK} strokeWidth={8} />
        <path d="M 1020,120 V 380 M 900,250 H 1140" stroke={INK} strokeWidth={6} />
        <TinRoof x={-100} y={20} w={2120} h={70} color="#7e766c" slope={14} />
        <path d="M 1500,90 V 220" stroke={INK} strokeWidth={4} />
        <circle cx={1500} cy={236} r={20} fill="#ffe08a" stroke={INK} strokeWidth={4} />
        <circle cx={1500} cy={236} r={150} fill="#ffe08a" opacity={0.12} />
        <rect x={1180} y={200} width={120} height={160} fill="#f6efe2" stroke={INK} strokeWidth={5} />
        <rect x={1180} y={200} width={120} height={36} fill="#d9503f" stroke={INK} strokeWidth={4} />
        {!withBag && (
          <g>
            <rect x={380} y={836} width={74} height={14} fill="#d9503f" stroke={INK} strokeWidth={3} transform="rotate(-6 380 836)" />
            <rect x={420} y={822} width={80} height={14} fill="#3b6ea5" stroke={INK} strokeWidth={3} />
            <rect x={460} y={842} width={74} height={12} fill="#e3a83b" stroke={INK} strokeWidth={3} transform="rotate(8 460 842)" />
          </g>
        )}
      </g>
    );
  };

const hotelLayers = (withBag: boolean): SceneDef["layers"] => () => [
  {
    key: "cot",
    y: 860,
    node: (
      <g>
        <Cot x={430} y={880} w={430} mattress="#d8cdb8" />
        {withBag && (
          <g transform="translate(396,742)">
            <rect x={-40} y={-10} width={80} height={96} rx={18} fill="#2f6fd0" stroke={INK} strokeWidth={5} />
            <rect x={-26} y={36} width={52} height={32} rx={8} fill="#5b92e6" stroke={INK} strokeWidth={4} />
          </g>
        )}
      </g>
    ),
  },
  {
    key: "sacks",
    y: 900,
    node: (
      <g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${1420 + i * 120},${860 - (i === 1 ? 70 : 0)})`}>
            <path d="M -50,40 Q -60,-30 -30,-50 L 30,-50 Q 60,-30 50,40 Z" fill="#e6d9b8" stroke={INK} strokeWidth={5} />
            <path d="M -30,-50 q 30,-26 60,0" fill="#d6c8a0" stroke={INK} strokeWidth={4} />
            <text x={0} y={0} textAnchor="middle" fontSize={26} fontWeight={700} fill="#b5423a">চাল</text>
          </g>
        ))}
      </g>
    ),
  },
];

const hotelBase = (id: "hotel" | "hotel-empty", withBag: boolean): SceneDef => ({
  id,
  name: "হোটেলের পেছনের ঘর",
  en: "Back room of the hotel",
  blurb: "চালের বস্তা, পুরান খাট, বাঁশের বেড়া",
  time: "দিন",
  floor: { y0: 880, y1: 1020, s0: 0.96, s1: 1.04 },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "cot-sit", kind: "sit", x: 470, y: 868, seatH: 100, face: 1, why: "খাটের কিনারায় বসে আছে", roles: ["*"] },
    { id: "cot-front", kind: "stand", x: 650, y: 965, face: 1, why: "খাটের সামনে", roles: ["*"] },
    { id: "mid", kind: "stand", x: 900, y: 960, face: 1, why: "ঘরের মাঝখানে", roles: ["*"] },
    { id: "mid-R", kind: "stand", x: 1160, y: 970, face: -1, why: "দরজার দিকে", roles: ["*"] },
    { id: "door", kind: "stand", x: 1640, y: 950, face: -1, why: "ঘরের দরজায়", roles: ["*"] },
  ],
  blocked: [
    { x: 210, y: 620, w: 460, h: 260 },
    { x: 1340, y: 740, w: 380, h: 130 },
  ],
  points: { cot: { x: 430, y: 780 }, sky: { x: 960, y: 100 } },
  entrances: { right: { x: 2040, y: 960 }, left: { x: -120, y: 960 } },
  Back: hotelBack(withBag),
  layers: hotelLayers(false),
  grade: { warm: "rgba(255,210,140,0.12)", dark: 0.4 },
});
export const hotel = hotelBase("hotel", true);
export const hotelEmpty = hotelBase("hotel-empty", false);
