import React from "react";
import { Shot, camTo } from "./Shot";
import { InsertShot } from "./Insert";
import { Arrow, Brand, Burst, C, Glow, Headline, Scribble, Stage, Tag, Vignette } from "./kit";

/** film frames used for the thumbnails (chapter start + offset) */
const F = { prologue: 100, gone: 13853, hotel: 12625, river: 1227, pot: 18953, encounter: 24288, tea: 6820 };
const headTeen = (x: number, y: number, s: number) => ({ x, y: y - 420 * s });

// 1 ─ "আমি ওরে হারাই নাই!"  (prologue, station)
export const T01: React.FC = () => {
  const h = headTeen(520, 960, 1.05);
  return (
    <Stage>
      <Shot frame={F.prologue} cam={camTo(h.x, h.y, 2.5, 1370, 500)} faces={{ bhai: "sad" }} />
      <Vignette strength={0.55} left={0.92} bottom={0.5} />
      <Glow x={1370} y={500} r={520} color="#ffb35a" opacity={0.55} />
      <Headline x={64} y={110} lines={[{ t: "আমি ওরে", size: 230, fill: C.white }, { t: "হারাই নাই!", size: 300, fill: C.yellow, dx: -6 }]} rot={-3} />
      <Tag x={90} y={800} text="আমি নিজেই…" size={104} rot={-4} />
      <Brand right x={36} y={34} />
    </Stage>
  );
};

// 2 ─ "গিয়ে দেখি — ছোট ভাই নাই!"  (hotel, empty)
export const T02: React.FC = () => (
  <Stage filter="saturate(1.2) contrast(1.15) brightness(1.0)">
    <Shot frame={F.gone} cam={camTo(1400, 560, 1.7, 1000, 700)} faces={{ bhai: "worried", lok: "forced-smile" }} />
    <Vignette strength={0.7} top={0.75} />
    {/* where the little brother stood */}
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform="translate(1690 760)" opacity={0.95}>
        <circle cx={0} cy={0} r={62} fill="rgba(255,255,255,0.10)" stroke={C.yellow} strokeWidth={9} strokeDasharray="22 16" />
        <path d="M -78,330 L -66,110 Q 0,76 66,110 L 78,330 Z" fill="rgba(255,255,255,0.08)" stroke={C.yellow} strokeWidth={9} strokeDasharray="22 16" strokeLinejoin="round" />
        <text x={0} y={36} textAnchor="middle" fontSize={110} fontWeight={800} fill={C.yellow} stroke="#13081c" strokeWidth={10} paintOrder="stroke" fontFamily="sans-serif">?</text>
      </g>
    </svg>
    <Arrow x1={1560} y1={450} x2={1650} y2={640} bend={-50} color={C.red} w={16} />
    <Headline x={60} y={70} lines={[{ t: "গিয়ে দেখি…", size: 150, fill: C.white }, { t: "ছোট ভাই নাই!", size: 250, fill: C.yellow }]} rot={-2} />
    <Brand right x={36} y={34} />
  </Stage>
);

// 3 ─ "ভালো চাকরি, নাকি ফাঁদ?"  (the man with the hotel offer)
export const T03: React.FC = () => (
  <Stage>
    <Shot frame={F.hotel} cam={camTo(1470, 600, 1.8, 940, 720)} faces={{ lok: "forced-smile", bhai: "suspicious", choto: "worried" }} />
    <Vignette strength={0.65} top={0.7} />
    <Glow x={600} y={640} r={460} color="#ffd36a" opacity={0.45} />
    <Headline x={56} y={78} lines={[{ t: "হোটেলের চাকরি!", size: 190, fill: C.white }, { t: "নাকি ফাঁদ?", size: 270, fill: C.red, dx: 20 }]} rot={-2} />
    <Tag x={44} y={900} text="ভালো খাবার, ভালো বেতন" size={60} rot={2} bg="#2b1d6b" />
    <Brand right x={36} y={34} />
  </Stage>
);

// 4 ─ "ভাইয়া, আমি তোমার লগে থাকমু" (river sunset)
export const T04: React.FC = () => (
  <Stage filter="saturate(1.35) contrast(1.08) brightness(1.05)">
    <Shot frame={F.river} cam={camTo(710, 640, 1.5, 960, 730)} faces={{ bhai: "worried", choto: "sad" }} />
    <Glow x={1500} y={380} r={700} color="#ffcf6a" opacity={0.7} blend="screen" />
    <Vignette strength={0.6} top={0.6} bottom={0.35} />
    <Headline x={0} y={64} align="center" width={1920} lines={[{ t: "“ভাইয়া, আমি", size: 160, fill: C.white }, { t: "তোমার লগে থাকমু”", size: 205, fill: C.yellow }]} rot={-1.5} />
    <Tag x={50} y={920} text="দুই ভাইয়ের গল্প" size={58} rot={-3} />
    <Brand right x={36} y={820} />
  </Stage>
);

// 5 ─ "মাঝরাতে ভাইঙ্গা পড়লো!" (neighbour's house into the river)
export const T05: React.FC = () => (
  <Stage filter="saturate(1.4) contrast(1.12) brightness(1.1)">
    <InsertShot id="collapse" t={0.82} f={46} style={{ transformOrigin: "0 0", transform: "translate(1230px,650px) scale(2.1) translate(-990px,-880px)" }} />
    <Glow x={1000} y={200} r={560} color="#bcd4ff" opacity={0.7} blend="screen" />
    <Vignette strength={0.7} left={0.8} bottom={0.4} />
    <Headline x={56} y={130} lines={[{ t: "মাঝরাতে!", size: 250, fill: C.yellow }, { t: "ঘর গেল নদীতে", size: 150, fill: C.white }]} rot={-3} />
    <Arrow x1={820} y1={620} x2={1160} y2={760} bend={-90} color={C.red} />
    <Tag x={60} y={820} text="পাশের বাড়ি ভাইঙ্গা পড়লো" size={66} rot={-2} />
    <Brand right x={36} y={34} />
  </Stage>
);

// 6 ─ "একটাই ছবি ছিল!" (Eid photo given to the police)
const PH = { s: 1.42, ox: 878, oy: 495, sx: 1290, sy: 590 };
const phx = (x: number) => PH.sx + (x - PH.ox) * PH.s;
const phy = (y: number) => PH.sy + (y - PH.oy) * PH.s;
export const T06: React.FC = () => (
  <Stage filter="saturate(1.3) contrast(1.1) brightness(1.05)">
    <InsertShot id="photo" t={0.9} f={30} style={{ transformOrigin: "0 0", transform: `translate(${PH.sx}px,${PH.sy}px) scale(${PH.s}) translate(${-PH.ox}px,${-PH.oy}px)` }} />
    <Glow x={1300} y={560} r={700} color="#ffd98a" opacity={0.5} blend="screen" />
    <Vignette strength={0.7} left={0.85} />
    <Scribble cx={phx(982)} cy={phy(545)} rx={105} ry={235} color={C.red} rot={4} />
    <Arrow x1={900} y1={820} x2={phx(930)} y2={phy(650)} bend={80} color={C.yellow} />
    <Headline x={56} y={70} lines={[{ t: "একটাই", size: 250, fill: C.white }, { t: "ছবি ছিল!", size: 270, fill: C.yellow }]} rot={-3} />
    <Tag x={60} y={830} text="থানায় জমা দিলাম" size={80} rot={-3} />
    <Brand right x={36} y={34} />
  </Stage>
);

// 7 ─ "আম্মা সেদিন ভাত রান্না করে নাই"
export const T07: React.FC = () => (
  <Stage filter="saturate(1.25) contrast(1.12) brightness(1.02)">
    <Shot frame={F.pot} cam={camTo(450, 640, 1.85, 620, 560)} faces={{ amma: "sad" }} />
    <Vignette strength={0.8} bottom={0.3} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(270deg, rgba(8,2,16,0.9) 0%, rgba(8,2,16,0.6) 38%, rgba(8,2,16,0) 62%)" }} />
    <Headline x={60} y={110} align="right" lines={[{ t: "সেদিন আম্মা", size: 130, fill: C.white }, { t: "ভাত রান্না", size: 215, fill: C.yellow }, { t: "করে নাই", size: 215, fill: C.red }]} rot={2} />
    <Tag x={70} y={800} align="right" text="মায়ের কান্না" size={74} rot={2} bg="#2b1d6b" />
    <Brand x={36} y={34} />
  </Stage>
);

// 8 ─ "ভাই, একটা ব্যাগ ধরবেন?"
export const T08: React.FC = () => (
  <Stage filter="saturate(1.35) contrast(1.1) brightness(1.04)">
    <Shot frame={F.encounter} cam={camTo(1395, 500, 1.75, 960, 650)} faces={{ bhai: "surprised", boy: "nervous" }} />
    <Vignette strength={0.6} top={0.65} />
    <Glow x={960} y={720} r={620} color="#ff9a5a" opacity={0.45} />
    <Headline x={0} y={60} align="center" width={1920} lines={[{ t: "“ভাই, একটা", size: 170, fill: C.white }, { t: "ব্যাগ ধরবেন?”", size: 235, fill: C.yellow }]} rot={-1.5} />
    <Tag x={40} y={930} align="right" text="সেই একই স্টেশন…" size={58} rot={-2} />
    <Brand right x={36} y={34} />
  </Stage>
);

// 9 ─ "স্কুল ছাইড়া চায়ের দোকানে"
export const T09: React.FC = () => (
  <Stage filter="saturate(1.3) contrast(1.1) brightness(1.05)">
    <Shot frame={F.tea} cam={camTo(780, 570, 1.5, 850, 610)} faces={{ bhai: "tired", choto: "sad" }} />
    <Vignette strength={0.6} bottom={0.45} />
    <Headline x={44} y={70} align="right" lines={[{ t: "স্কুল ছাইড়া", size: 150, fill: C.white }, { t: "চায়ের দোকানে!", size: 185, fill: C.yellow }]} rot={-2} />
    <Tag x={50} y={900} text="ছোট ভাইয়ের জন্য" size={72} rot={-3} />
    <Brand x={36} y={34} />
  </Stage>
);

// 10 ─ "নীল ব্যাগটা ফেলে দেয় নাই"
export const T10: React.FC = () => (
  <Stage filter="saturate(1.3) contrast(1.1) brightness(1.15)">
    <InsertShot id="bag" t={1} f={20} style={{ transformOrigin: "0 0", transform: "translate(1380px,590px) scale(1.5) translate(-960px,-620px)" }} />
    <Glow x={1380} y={520} r={760} color="#ffd27a" opacity={0.45} blend="screen" />
    <Vignette strength={0.7} left={0.9} />
    <Headline x={56} y={100} lines={[{ t: "নীল ব্যাগটা", size: 245, fill: "#6cc4ff" }, { t: "আম্মা ফেলে", size: 170, fill: C.white }, { t: "দেয় নাই!", size: 250, fill: C.yellow }]} rot={-3} />
    <Tag x={60} y={900} text="ফিরে আসার অপেক্ষায়…" size={58} rot={-2} />
    <Brand right x={36} y={34} />
  </Stage>
);

export const DESIGNS: Record<string, React.FC> = { T01, T02, T03, T04, T05, T06, T07, T08, T09, T10 };
