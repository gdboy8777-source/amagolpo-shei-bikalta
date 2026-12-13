import type { Action } from "../engine/types";
import { STORY_BY_KEY } from "../engine/stories";
import { compile } from "../engine/compile";
import type { Timeline } from "../engine/timeline";
import { CHAPTERS, type Chapter } from "./chapters";
import ALIGN_RAW from "./align.json";

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const SEED = 7;
export const TAIL_S = 4.5; // quiet outro after the narration ends
export const NARRATION_S = 951.77;

export interface Para {
  s: number;
  e: number;
  text: string;
  gaps: [number, number][];
}
export const ALIGN = ALIGN_RAW as unknown as Para[];

const sec = (v: number) => Math.round(v * FPS);

export interface BuiltChapter {
  def: Chapter;
  start: number; // film frame
  len: number;
  tl: Timeline;
}

// ── split one paragraph window into several consecutive pieces, snapping to real pauses ──
export function splitWindow(para: Para, weights: number[]): { s: number; e: number }[] {
  const n = weights.length;
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const bounds: number[] = [para.s];
  let acc = 0;
  for (let i = 0; i < n - 1; i++) {
    acc += weights[i];
    const prop = para.s + (acc / total) * (para.e - para.s);
    let best = prop;
    let bestD = 0.75;
    for (const [a, b] of para.gaps) {
      const c = (a + b) / 2;
      const d = Math.abs(c - prop);
      if (d < bestD && c > bounds[bounds.length - 1] + 0.25 && c < para.e - 0.2) {
        bestD = d;
        best = c;
      }
    }
    bounds.push(best);
  }
  bounds.push(para.e);
  return bounds.slice(0, -1).map((s, i) => ({ s, e: bounds[i + 1] }));
}

type Speech = { p: number; text: string };
function flatten(actions: Action[], out: Speech[] = []): Speech[] {
  for (const a of actions) {
    if (a.t === "narrate" || a.t === "say") {
      if (a.p === undefined) throw new Error("speech item without paragraph index: " + a.text.slice(0, 20));
      out.push({ p: a.p, text: a.text });
    } else if (a.t === "par" || a.t === "seq") flatten(a.actions, out);
  }
  return out;
}

export function chapterBounds(): { start: number; end: number }[] {
  const total = sec(NARRATION_S + TAIL_S);
  const starts = CHAPTERS.map((c, i) => (i === 0 ? 0 : sec((ALIGN[c.p0 - 1].e + ALIGN[c.p0].s) / 2)));
  return starts.map((s, i) => ({ start: s, end: i + 1 < starts.length ? starts[i + 1] : total }));
}

let cache: { chapters: BuiltChapter[]; total: number } | null = null;
export function buildFilm() {
  if (cache) return cache;
  const bounds = chapterBounds();
  const chapters: BuiltChapter[] = CHAPTERS.map((def, i) => {
    const { start, end } = bounds[i];
    const len = end - start;
    STORY_BY_KEY["amagolpo-" + def.key] = {
      key: "amagolpo-" + def.key,
      title: def.title,
      en: def.key,
      scene: def.scene,
      logline: def.title,
      roles: def.roles,
      beats: def.beats,
    };
    const items = flatten(def.beats);
    const groups = new Map<number, number[]>();
    items.forEach((it, idx) => groups.set(it.p, [...(groups.get(it.p) ?? []), idx]));
    const cues: { start: number; end: number }[] = new Array(items.length);
    groups.forEach((idxs, p) => {
      const para = ALIGN[p];
      const parts = splitWindow(para, idxs.map((k) => Math.max(6, [...items[k].text].length)));
      idxs.forEach((k, j) => {
        const a = sec(parts[j].s) - start;
        const b = sec(parts[j].e) - start - (j < idxs.length - 1 ? 1 : 0);
        cues[k] = { start: Math.max(0, a), end: Math.max(a + 6, b) };
      });
    });
    const tl = compile("amagolpo-" + def.key, SEED, { audio: { cues, durationFrames: len } });
    return { def, start, len, tl };
  });
  cache = { chapters, total: sec(NARRATION_S + TAIL_S) };
  return cache;
}

// ───────── cut-aways ─────────
export type InsertId = "poles" | "collapse" | "photo" | "notebook" | "dirt" | "bag" | "rivertakes" | "endcard";
export const INSERTS: { id: InsertId; p0: number; p1: number; pre?: number; post?: number }[] = [
  { id: "dirt", p0: 7, p1: 7, pre: 0.2, post: 0.2 },
  { id: "poles", p0: 14, p1: 15, pre: 0.15, post: 0.3 },
  { id: "collapse", p0: 19, p1: 19, pre: 0.4, post: 0.3 },
  { id: "photo", p0: 116, p1: 117, pre: 0.15, post: 0.3 },
  { id: "bag", p0: 149, p1: 150, pre: 0.15, post: 0.3 },
  { id: "notebook", p0: 152, p1: 153, pre: 0.15, post: 0.3 },
  { id: "rivertakes", p0: 155, p1: 157, pre: 0.2, post: 0.3 },
  { id: "endcard", p0: 206, p1: 207, pre: 0.3, post: 0 },
];
export const insertRange = (i: (typeof INSERTS)[number]) => {
  const s = sec(ALIGN[i.p0].s - (i.pre ?? 0));
  const e = i.id === "endcard" ? sec(NARRATION_S + TAIL_S - 2.4) : sec(ALIGN[i.p1].e + (i.post ?? 0));
  return { from: s, len: e - s };
};

// ───────── subtitles (separate file – never burned in) ─────────
const SENT = /[^।?!…]+[।?!…]*/g;
export interface SubRow {
  start: number;
  end: number;
  text: string;
}
export function subtitleRows(): SubRow[] {
  const rows: SubRow[] = [];
  ALIGN.forEach((para) => {
    const parts = (para.text.match(SENT) ?? [para.text]).map((s) => s.trim()).filter(Boolean);
    const win = splitWindow(para, parts.map((p) => [...p].length));
    parts.forEach((text, i) => rows.push({ start: win[i].s, end: Math.max(win[i].s + 0.6, win[i].e), text }));
  });
  return rows;
}
const ts = (sec_: number) => {
  const ms = Math.round(sec_ * 1000);
  const p = (n: number, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))},${p(ms % 1000, 3)}`;
};
export const toSRT = (rows: SubRow[]) => rows.map((r, i) => `${i + 1}\n${ts(r.start)} --> ${ts(r.end)}\n${r.text}\n`).join("\n");

// ───────── audio mix ─────────
// Narration is the master (gain 1). Music sits ~30 dB under it (measured in scripts/mix-levels) and ducks under speech.
export const MUSIC_GAIN = 0.0115; // narration RMS -24.0 dBFS, music RMS -15.3 dBFS → x0.0115 = 30 dB under narration
export const speechWindows = () => ALIGN.map((p) => ({ a: sec(p.s), b: sec(p.e) }));
