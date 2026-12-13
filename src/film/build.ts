import type { Action } from "../engine/types";
import { STORY_BY_KEY } from "../engine/stories";
import { compile } from "../engine/compile";
import type { Timeline } from "../engine/timeline";
import { CHAPTERS, type Chapter } from "./chapters";
import ALIGN_RAW from "./align.json";
import WORDS_RAW from "./words.json";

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

// word-level timings from forced alignment of the narration (scripts/align/forced_align.py, CI job "align")
export interface WordT {
  w: string;
  s: number;
  e: number;
  sc?: number;
}
export const WORDS = WORDS_RAW as unknown as WordT[][];
const PUNCT_RE = /[।,?!‘’“”"'…\-—.;:]/g;
const tokensOf = (text: string) => text.split(/\s+/).filter((w) => w.replace(PUNCT_RE, "").length > 0);

const sec = (v: number) => Math.round(v * FPS);

export interface BuiltChapter {
  def: Chapter;
  start: number; // film frame
  len: number;
  tl: Timeline;
}

// ── split one paragraph window into several consecutive pieces ──
// The narration audio is the master. A paragraph is cut where the narrator really pauses:
//  • positions are measured on the *speech-time* axis (pauses removed), so commas/full-stops (which the narrator
//    holds for 0.3-1.1 s) do not distort the proportional estimate;
//  • every boundary is snapped to a detected pause – the piece before ends where the voice stops and the piece
//    after starts where the voice resumes (no bubble / caption appears while the narrator is still silent);
//  • pauses that are not used as boundaries are returned per piece (`gaps`) so mouths can close during them.
export interface Piece {
  s: number;
  e: number;
  gaps: [number, number][];
}
const MIN_GAP = 0.12;
export function splitPieces(para: Para, weights: number[]): Piece[] {
  const n = weights.length;
  const gaps = para.gaps.filter(([a, b]) => b - a >= MIN_GAP && a > para.s + 0.05 && b < para.e - 0.05).sort((x, y) => x[0] - y[0]);
  // speech-time position of a wall-clock time
  const T = (x: number) => {
    let t = x - para.s;
    for (const [a, b] of gaps) {
      if (x >= b) t -= b - a;
      else if (x > a) t -= x - a;
    }
    return t;
  };
  const wall = (tau: number) => {
    let acc = 0;
    let cur = para.s;
    for (const [a, b] of gaps) {
      const seg = a - cur;
      if (acc + seg >= tau) return cur + (tau - acc);
      acc += seg;
      cur = b;
    }
    return cur + (tau - acc);
  };
  const Ts = T(para.e);
  const total = weights.reduce((x, y) => x + y, 0) || 1;
  const taus: number[] = [];
  let acc = 0;
  for (let i = 0; i < n - 1; i++) {
    acc += weights[i];
    taus.push((acc / total) * Ts);
  }
  // choose, for every boundary, a pause (index) or a free cut (-1); boundaries stay in order (dynamic programming)
  const FREE = 0.55;
  type Opt = { gi: number; cost: number; pos: number };
  const options = (i: number): Opt[] => {
    const o: Opt[] = [{ gi: -1, cost: FREE, pos: wall(taus[i]) }];
    gaps.forEach(([a, b], gi) => {
      const d = Math.abs(T(a) - taus[i]);
      const lim = Math.max(1.4, 0.25 * Ts);
      if (d > lim) return;
      o.push({ gi, cost: d - 0.8 * Math.min(1.2, b - a), pos: (a + b) / 2 });
    });
    return o;
  };
  const memo = new Map<string, { cost: number; pick: Opt[] }>();
  const solve = (i: number, prev: number): { cost: number; pick: Opt[] } => {
    if (i === n - 1) return { cost: 0, pick: [] };
    const key = i + ":" + prev;
    const hit = memo.get(key);
    if (hit) return hit;
    let best = { cost: Infinity, pick: [] as Opt[] };
    for (const o of options(i)) {
      if (o.gi >= 0 && o.gi <= prev) continue;
      if (o.gi < 0 && prev >= 0) {
        // free cut must lie after the previous pause
        if (o.pos <= gaps[prev][1] + 0.2) continue;
      }
      const rest = solve(i + 1, o.gi >= 0 ? o.gi : prev);
      const c = o.cost + rest.cost;
      if (c < best.cost) best = { cost: c, pick: [o, ...rest.pick] };
    }
    memo.set(key, best);
    return best;
  };
  const picks = n > 1 ? solve(0, -1).pick : [];
  const cuts: { e: number; s: number; gi: number }[] = picks.map((o) =>
    o.gi >= 0 ? { e: gaps[o.gi][0], s: gaps[o.gi][1], gi: o.gi } : { e: o.pos, s: o.pos, gi: -1 }
  );
  const used = new Set(cuts.map((c) => c.gi).filter((g) => g >= 0));
  const out: Piece[] = [];
  for (let i = 0; i < n; i++) {
    const s0 = i === 0 ? para.s : cuts[i - 1].s;
    const e0 = i === n - 1 ? para.e : cuts[i].e;
    out.push({ s: s0, e: Math.max(s0 + 0.1, e0), gaps: gaps.filter(([a, b], gi) => !used.has(gi) && a >= s0 && b <= e0) });
  }
  return out;
}
export function splitWindow(para: Para, weights: number[]): { s: number; e: number }[] {
  return splitPieces(para, weights).map(({ s, e }) => ({ s, e }));
}

/**
 * Times for consecutive texts that together make up paragraph `p`.
 * Uses the forced-aligned word times when they are available and consistent with the script (exact word
 * boundaries); otherwise falls back to the pause-aware proportional split.
 */
export function pieceTimes(p: number, texts: string[]): Piece[] {
  const para = ALIGN[p];
  const words = WORDS[p];
  const counts = texts.map((t) => tokensOf(t).length);
  const total = counts.reduce((a, b) => a + b, 0);
  const inGaps = (s: number, e: number): [number, number][] => para.gaps.filter(([a, b]) => b - a >= MIN_GAP && a >= s && b <= e);
  if (words && words.length > 0 && words.length === total && counts.every((c) => c > 0)) {
    // boundary between two consecutive texts: the narrator's real pause if there is one there (picture/caption
    // follows the voice – previous piece ends where the voice stops, next piece starts where it resumes),
    // otherwise the instant midway between the last word of one piece and the first word of the next.
    const cuts: { e: number; s: number }[] = [];
    let k = 0;
    for (let i = 0; i < counts.length - 1; i++) {
      k += counts[i];
      const prev = words[k - 1];
      const next = words[k];
      const gap = para.gaps.find(([a, b]) => b - a >= MIN_GAP && a >= prev.e - 0.12 && b <= next.s + 0.12 && a < next.s && b > prev.e);
      if (gap) cuts.push({ e: gap[0], s: gap[1] });
      else {
        const m = (prev.e + next.s) / 2;
        cuts.push({ e: m, s: m });
      }
    }
    return counts.map((_, i) => {
      const s = i === 0 ? para.s : cuts[i - 1].s;
      const e = i === counts.length - 1 ? para.e : cuts[i].e;
      return { s, e: Math.max(s + 0.1, e), gaps: inGaps(s, e) };
    });
  }
  return splitPieces(para, texts.map((t) => Math.max(4, syllables(t))));
}

const CONS = /[কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহড়ঢ়য়ৎ]/;
const IVOW = /[অআইঈউঊঋএঐওঔ]/;
/** rough syllable count of Bangla text (speech-time weight) */
export function syllables(text: string): number {
  const ch = [...text];
  let n = 0;
  ch.forEach((c, i) => {
    if (IVOW.test(c)) n++;
    else if (CONS.test(c) && ch[i + 1] !== "্") n++;
  });
  return Math.max(1, n);
}

type Speech = { p: number; text: string };
export function flatten(actions: Action[], out: Speech[] = []): Speech[] {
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
    const cues: { start: number; end: number; gaps?: [number, number][] }[] = new Array(items.length);
    groups.forEach((idxs, p) => {
      const parts = pieceTimes(p, idxs.map((k) => items[k].text));
      idxs.forEach((k, j) => {
        const a = sec(parts[j].s) - start;
        const b = sec(parts[j].e) - start - (j < idxs.length - 1 ? 1 : 0);
        const cs = Math.max(0, a);
        const ce = Math.max(a + 6, b);
        const gaps = parts[j].gaps.map(([g0, g1]) => [sec(g0) - start, sec(g1) - start] as [number, number]).filter(([g0, g1]) => g1 > cs && g0 < ce && g1 - g0 >= 3);
        cues[k] = { start: cs, end: ce, gaps };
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
  ALIGN.forEach((para, pi) => {
    const parts = (para.text.match(SENT) ?? [para.text]).map((s) => s.trim()).filter(Boolean);
    const win = pieceTimes(pi, parts);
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
