import type { Action, CharSpec, Emotion, GestureName, RoleSlot, SceneId } from "../engine/types";
import ALIGN from "./align.json";

// ─────────────────────────────────────────────────────────────────────────────
//  "সেই বিকালটা" — the narration is the master timeline.
//  Every chapter owns a run of narrated paragraphs [p0..p1]; N()/S() items carry the
//  paragraph index `p` so the builder can lay them on the real spoken audio.
// ─────────────────────────────────────────────────────────────────────────────

export const PARA: string[] = (ALIGN as { text: string }[]).map((x) => x.text);

type Extra = { emo?: Emotion; emo2?: Emotion; mix?: number; g?: GestureName; pointAt?: string };
const N = (p: number, text?: string): Action => ({ t: "narrate", text: text ?? PARA[p], p });
const S = (p: number, who: string, to: string | string[], text: string, x: Extra = {}): Action => ({ t: "say", who, to, text, p, ...x });
const par = (...actions: Action[]): Action => ({ t: "par", actions });
const enter = (who: string, from: string, to: string | { near: string; gap?: number }): Action => ({ t: "enter", who, from, to });
const walk = (who: string, to: string | { x: number; y: number } | { near: string; gap?: number }): Action => ({ t: "walk", who, to });
const emo = (who: string, e: Emotion): Action => ({ t: "emote", who, emo: e });
const wait = (frames: number): Action => ({ t: "wait", frames });
const exitR = (i: number) => ({ x: 2080 + i * 150, y: 960 });
const exitL = (i: number) => ({ x: -160 - i * 150, y: 960 });
const seq = (...actions: Action[]): Action => ({ t: "seq", actions });
const look = (who: string, at: string, dur = 60): Action => ({ t: "look", who, at, dur });
const react = (who: string, kind: "nod" | "shake" | "laugh" | "gasp" | "sigh" | "tilt", dur = 36): Action => ({ t: "react", who, kind, dur });

// ───────── the cast (looks are fixed so every shot keeps the same people) ─────────
const SK = "#b9855a";
const spec = (o: Partial<CharSpec>) => o;
const bhai = (spot: string, o: { hidden?: boolean; props?: RoleSlot["props"] } = {}): RoleSlot => ({
  id: "bhai", pool: ["teenBoy"], spot, name: "ভাইয়া", hidden: o.hidden, props: o.props,
  look: spec({ skin: SK, hair: "short", hairColor: "#1d1520", beard: "none", outfit: "tshirt-pant", top: "#2f7f7a", bottom: "#3a3a3f", footwear: "sandal", glasses: false, color: "#2f7f7a" }),
});
const bhaiA = (spot: string, o: { hidden?: boolean; props?: RoleSlot["props"] } = {}): RoleSlot => ({
  id: "bhai", pool: ["teenBoy"], spot, name: "ভাইয়া", hidden: o.hidden, props: o.props,
  look: spec({ age: "adult", build: "mid", scale: 1.04, skin: SK, hair: "short", hairColor: "#1d1520", beard: "stubble", outfit: "shirt-pant", top: "#2f7f7a", bottom: "#2e3a4f", footwear: "shoes", glasses: false, color: "#2f7f7a" }),
});
const choto = (spot: string, o: { hidden?: boolean; props?: RoleSlot["props"]; bag?: boolean } = {}): RoleSlot => ({
  id: "choto", pool: ["boyChild"], spot, name: "ছোট ভাই", hidden: o.hidden, props: o.props,
  look: spec({ skin: "#c08a5c", hair: "short", hairColor: "#1d1520", outfit: "tshirt-pant", top: "#e3a83b", bottom: "#4a3b32", footwear: "barefoot", backpack: !!o.bag, color: "#c9803b" }),
});
const abba = (spot: string, o: { hidden?: boolean; props?: RoleSlot["props"]; old?: boolean } = {}): RoleSlot => ({
  id: "abba", pool: ["farmer"], spot, name: "আব্বা", hidden: o.hidden, props: o.props,
  look: spec({ skin: "#9a6a43", build: "slim", scale: 1, hair: "short", hairColor: o.old ? "#b9b4bd" : "#2b1d33", beard: o.old ? "beard" : "moustache", beardColor: o.old ? "#b9b4bd" : "#2b1d33", outfit: "lungi-shirt", top: "#d6c8a8", bottom: "#3b5b8c", accent: "#b5423a", gamchha: true, wrinkles: !!o.old, age: o.old ? "elder" : "adult", footwear: "sandal", color: "#3b6ea5" }),
});
const amma = (spot: string, o: { hidden?: boolean; props?: RoleSlot["props"]; old?: boolean } = {}): RoleSlot => ({
  id: "amma", pool: ["mother"], spot, name: "আম্মা", hidden: o.hidden, props: o.props,
  look: spec({ skin: SK, hair: "bun", hairColor: o.old ? "#b9b4bd" : "#1d1520", outfit: "saree", top: "#8a5a7a", topLight: "#a97b99", bottom: "#8a5a7a", accent: "#e3a83b", wrinkles: !!o.old, footwear: "sandal", color: "#a14f63" }),
});
const lok = (spot: string, o: { hidden?: boolean } = {}): RoleSlot => ({
  id: "lok", pool: ["officeman"], spot, name: "লোকটা", hidden: o.hidden,
  look: spec({ skin: "#a87a52", build: "stocky", hair: "short", hairColor: "#2b1d33", beard: "moustache", beardColor: "#2b1d33", glasses: false, outfit: "lungi-shirt", top: "#8a8f6a", bottom: "#7a3d4d", footwear: "sandal", color: "#8a5a2c" }),
});
const pol = (spot: string): RoleSlot => ({
  id: "pol", pool: ["officeman"], spot, name: "পুলিশ", props: ["pen", "notebook"],
  look: spec({ skin: "#b0804f", build: "mid", hair: "crop", hairColor: "#1d1520", beard: "moustache", glasses: false, outfit: "shirt-pant", top: "#b5a26a", bottom: "#5a4d32", footwear: "shoes", color: "#5a4d32" }),
});
const boy = (spot: string, o: { hidden?: boolean; props?: RoleSlot["props"] } = {}): RoleSlot => ({
  id: "boy", pool: ["teenBoy"], spot, name: "ছেলেটা", hidden: o.hidden, props: o.props,
  look: spec({ skin: "#8a5a3a", hair: "crop", hairColor: "#1d1520", outfit: "tshirt-pant", top: "#a14f3b", bottom: "#4a3b32", footwear: "barefoot", color: "#a14f3b" }),
});
const other = (spot: string, o: { hidden?: boolean } = {}): RoleSlot => ({
  id: "other", pool: ["boyChild"], spot, name: "অচেনা ছেলে", hidden: o.hidden,
  look: spec({ skin: "#c08a5c", hair: "short", hairColor: "#1d1520", outfit: "tshirt-pant", top: "#6a8fb0", bottom: "#4a3b32", footwear: "barefoot", color: "#4a78b8" }),
});
const side = (id: string, name: string, pool: string, spot: string, look: Partial<CharSpec>, o: { hidden?: boolean; props?: RoleSlot["props"] } = {}): RoleSlot => ({
  id, pool: [pool], spot, name, hidden: o.hidden, props: o.props, look,
});

export interface Chapter {
  key: string;
  title: string;
  scene: SceneId;
  p0: number;
  p1: number;
  roles: RoleSlot[];
  beats: Action[];
  fade?: boolean | "out"; // dip-to-black at the edges (default true; false = hard cut; "out" = hard cut in, fade out)
}

export const CHAPTERS: Chapter[] = [
  // ── 0. prologue: the station today ──
  {
    key: "prologue", title: "রেলস্টেশন — আজ", scene: "station", p0: 0, p1: 1,
    roles: [bhaiA("plat-L"), boy("plat-R", { hidden: true, props: ["bag"] })],
    beats: [emo("bhai", "sad"), N(0), par(enter("boy", "right", "plat-R"), N(1)), look("bhai", "boy", 70)],
  },
  // ── 1. the promise ──
  {
    key: "promise", title: "‘আমি তোমার লগে থাকমু’", scene: "lane", p0: 2, p1: 4,
    roles: [bhai("by-table"), choto("table-far", { bag: true })],
    beats: [
      N(2, "কারণ আমার ছোট ভাইও একদিন আমারে কইছিল,"),
      S(2, "choto", "bhai", "ভাইয়া, আমি তোমার লগে থাকমু। অন্য কারও লগে যামু না।", { emo: "sad", g: "chest" }),
      N(3, "আমি ওরে বুঝাইছিলাম,"),
      S(3, "bhai", "choto", "কয়েকদিন থাক। টাকা জমলেই তোরে নিয়া আসুম।", { emo: "worried", g: "open" }),
      par(N(4), emo("choto", "disappointed"), emo("bhai", "sad")),
    ],
  },
  // ── 2. the river ──
  {
    key: "river", title: "বড় নদীর পাশে", scene: "ghat", p0: 5, p1: 5,
    roles: [bhai("ghat-A"), choto("bank-C")],
    beats: [par(walk("choto", { near: "bhai", gap: 300 }), N(5)), look("bhai", "choto", 50)],
  },
  // ── 3. the boy who drew rivers ──
  {
    key: "drawing", title: "সব ছবিতে নদী", scene: "village", p0: 6, p1: 11,
    roles: [bhai("yard-center"), choto("pidi", { props: ["stick"] })],
    beats: [
      N(6), N(7),
      N(8, "একবার জিগাইলাম,"), S(8, "bhai", "choto", "তুই সব ছবিতে নদী আঁকস কেন?", { g: "point", emo: "happy" }),
      N(9, "কইলো,"), S(9, "choto", "bhai", "নদী না থাকলে আমাগো বাড়ি কই থাকবো?", { emo: "happy", g: "explain" }),
      par(N(10), react("bhai", "laugh", 60), react("choto", "laugh", 60)),
      par(N(11), emo("bhai", "worried"), emo("choto", "neutral")),
    ],
  },
  // ── 4. the house ──
  {
    key: "house", title: "বাঁশঝাড়, উঠান, নৌকা", scene: "village", p0: 12, p1: 12,
    roles: [amma("kitchen"), abba("door-step", { hidden: true })],
    beats: [par(enter("abba", "left", "yard-center"), N(12)), look("amma", "abba", 40)],
  },
  // ── 5. poles against the river ──
  {
    key: "poles", title: "দুইটা বাঁশ", scene: "ghat", p0: 13, p1: 18,
    roles: [abba("bank-C"), amma("ghat-A", { hidden: true })],
    beats: [
      N(13), N(14),
      par(enter("amma", "left", { near: "abba", gap: 330 }), N(15)),
      N(16, "আম্মা একদিন জিগাইলো,"),
      S(16, "amma", "abba", "এইভাবে কয়দিন বাঁশ পুঁতবা?", { emo: "worried" }),
      N(17, "আব্বা কইলো,"), S(17, "abba", "amma", "দেখি নদী আর কতটুকু আসে।", { emo: "tired" }),
      par(N(18), emo("abba", "sad"), emo("amma", "worried")),
    ],
  },
  // ── 6. the night the bank fell ──
  {
    key: "collapse", title: "ভাঙনের রাত", scene: "village-night", p0: 19, p1: 22,
    roles: [abba("yard-center", { hidden: true }), amma("door-step", { hidden: true }), bhai("yard-right", { hidden: true }), choto("kitchen", { hidden: true })],
    beats: [
      { t: "event", name: "thunder" },
      N(19),
      par(enter("abba", "left", "yard-center"), enter("amma", "left", "door-step"), enter("bhai", "left", "yard-right"), enter("choto", "left", { near: "amma", gap: 190 }), N(20)),
      par(N(21), look("abba", "path", 90), look("bhai", "path", 90), emo("amma", "worried")),
      par(N(22), emo("abba", "restrained-anger"), emo("amma", "sad")),
    ],
  },
  // ── 7. packing ──
  {
    key: "packing", title: "ঘর ছাড়ার সকাল", scene: "village", p0: 23, p1: 33,
    roles: [abba("door-step"), amma("kitchen", { props: ["basket"] }), bhai("yard-center"), choto("yard-right", { bag: true, props: ["book"] })],
    beats: [
      N(23),
      par(N(24), react("amma", "sigh", 50), look("bhai", "door", 60)),
      par(N(25), emo("choto", "worried")),
      N(26, "জিগাইলো,"), S(26, "choto", "abba", "আব্বা, আমরা কি নানুবাড়ি যাইতেছি?", { emo: "worried" }),
      par(N(27), emo("abba", "sad"), look("abba", "sky", 80)),
      par(N(28), look("choto", "door", 150), emo("choto", "sad")),
      N(29, "একবার কইলো,"), S(29, "choto", "bhai", "ভাইয়া, আমাদের আমগাছটা কি সঙ্গে নিতে পারমু?", { emo: "worried", g: "open" }),
      N(30, "আমি কইলাম,"), S(30, "bhai", "choto", "গাছ আবার সঙ্গে নেয় কেমনে?", { emo: "tired" }),
      N(31, "ও কইলো,"), S(31, "choto", "bhai", "তাইলে আমরা আবার আইসা লাগামু।", { emo: "sad" }),
      N(32, "আমি কইলাম,"), S(32, "bhai", "choto", "হ, আবার লাগামু।", { emo: "forced-smile" }),
      par(N(33), walk("amma", exitR(0)), seq(wait(30), walk("choto", exitR(1))), seq(wait(60), walk("bhai", exitR(2))), seq(wait(90), walk("abba", exitR(3)))),
    ],
  },
  // ── 8. Dhaka: the first months ──
  {
    key: "dhaka-arrive", title: "ঢাকা — টিনের ঘর", scene: "lane", p0: 34, p1: 36,
    roles: [abba("lane-L", { props: ["basket"] }), amma("by-table"), bhai("table-far"), choto("stool", { bag: true })],
    beats: [N(34), N(35), par(walk("abba", "left"), walk("amma", "right"), N(36))],
  },
  {
    key: "tea-work", title: "চায়ের দোকানে", scene: "tea-stall", p0: 37, p1: 39,
    roles: [bhai("counter", { props: ["towel"] }), choto("bench-L", { bag: true })],
    beats: [par(N(37), { t: "use", who: "bhai", kind: "wipe" }), N(38), par(N(39), walk("choto", "street"), look("choto", "sky", 90))],
  },
  // ── 9. the nights ──
  {
    key: "nights", title: "শহরের রাত", scene: "rainy-home", p0: 40, p1: 54,
    roles: [bhai("mid", { props: ["plate"] }), choto("cot-edge", { bag: true }), abba("by-door", { hidden: true })],
    beats: [
      par(walk("bhai", { near: "choto", gap: 230 }), N(40)),
      N(41),
      N(42, "একদিন রাতে আমারে কইলো,"), S(42, "choto", "bhai", "ভাইয়া, এখানে কি কোনো নদী নাই?", { emo: "sad" }),
      N(43, "আমি কইলাম,"), S(43, "bhai", "choto", "আছে।", { emo: "tired" }),
      N(44, "জিগাইলো,"), S(44, "choto", "bhai", "তাইলে আমাদের বাড়ি কই?", { emo: "sad" }),
      N(45, "আমি ওর মাথায় হাত দিয়া কইলাম,"), S(45, "bhai", "choto", "একদিন আবার বানামু।", { emo: "forced-smile" }),
      par(N(46), emo("choto", "sad")),
      N(47, "তারপর কইলো,"), S(47, "choto", "bhai", "আমার স্কুলব্যাগটা কই রাখমু?", { emo: "worried" }),
      N(48, "আমি হাসতে হাসতে কইলাম,"), S(48, "bhai", "choto", "আগে স্কুলে ভর্তি হ। তারপর ব্যাগ রাখার জায়গা ঠিক করমু।", { emo: "forced-smile" }),
      par(N(49), emo("bhai", "sad")),
      par(enter("abba", "door", "by-door"), N(50)),
      par(N(51), emo("abba", "tired")),
      par({ t: "give", from: "bhai", to: "choto", prop: "plate" }, N(52)),
      N(53, "আমি রাগ কইরা কইতাম,"), S(53, "bhai", "choto", "তুই খা। আমার লাগবো না।", { emo: "irritated" }),
      N(54, "ও কইতো,"), S(54, "choto", "bhai", "তুমি না খাইলে আমি খামু না।", { emo: "sad" }),
    ],
  },
  // ── 10. the stranger at the tea stall ──
  {
    key: "stranger", title: "হোটেলওয়ালার প্রস্তাব", scene: "tea-stall", p0: 55, p1: 62,
    roles: [bhai("counter", { props: ["cup"] }), choto("bench-R", { bag: true }), lok("front-counter", { hidden: true }), abba("street", { hidden: true })],
    beats: [
      par(enter("lok", "left", "front-counter"), N(55)),
      N(56, "আমার ছোট ভাইরে দেইখা কইলো,"), S(56, "lok", "bhai", "এই পোলাডা সারাদিন এখানে বইসা থাকে ক্যান?", { emo: "suspicious" }),
      N(57, "আমি কইলাম,"), S(57, "bhai", "lok", "আমার লগে থাকে।", { emo: "worried" }),
      N(58, "লোকটা কইলো,"), S(58, "lok", "bhai", "আমার হোটেলের পিছনে জায়গা আছে। চাইলে কয়েকদিন আমার কাছে রাখতে পারো। খাওন পরন হইবো, দোকানের ছোটখাটো কাম শিখবো। পরে স্কুলেও ভর্তি করাইয়া দিমু।", { emo: "happy", g: "open" }),
      par(N(59), emo("bhai", "worried")),
      par(enter("abba", "right", "street"), N(60)),
      N(61, "কইলো,"), S(61, "lok", "abba", "আপনারা এত কষ্ট করেন। পোলাডা একা একা রাস্তায় ঘুরে। আমার কাছে থাকলে অন্তত নিরাপদে থাকবো।", { emo: "forced-smile", g: "explain" }),
      par(N(62), emo("abba", "worried")),
    ],
  },
  // ── 11. the argument at night ──
  {
    key: "argument", title: "আম্মার না", scene: "rainy-home", p0: 63, p1: 69,
    roles: [abba("mid"), amma("cot-edge"), bhai("by-door")],
    beats: [
      par(walk("abba", { near: "amma", gap: 300 }), N(63)),
      par(N(64), emo("amma", "angry")),
      N(65, "কইলো,"), S(65, "amma", "abba", "ছোট মানুষ। নিজের বাড়িতে খাইতে দিতে পারি না, অন্যের বাড়িতে পাঠাইয়া দিমু?", { emo: "angry", g: "chest" }),
      N(66, "আব্বা কইলো,"), S(66, "abba", "amma", "কয়দিনের ব্যাপার। একটু ভালো খাইতে পারবো। আমরা ঘরটা ঠিকমতো গোছাইয়া নিলে আবার নিয়া আসুম।", { emo: "tired", g: "open" }),
      par(N(67), emo("bhai", "worried")),
      par(N(68), emo("bhai", "worried"), look("bhai", "cot", 80)),
      par(N(69), emo("bhai", "forced-smile")),
    ],
  },
  // ── 12. the morning he was handed over ──
  {
    key: "handover", title: "‘সবাই আসবো’", scene: "lane", p0: 70, p1: 77,
    roles: [bhai("by-table"), choto("table-far", { bag: true })],
    beats: [
      N(70),
      N(71, "কইলাম,"), S(71, "bhai", "choto", "তুই কয়েকদিন ওই চাচার লগে থাক। আমি কাম শেষে তোরে দেখতে যামু।", { emo: "forced-smile", g: "explain" }),
      N(72, "ও জিগাইলো,"), S(72, "choto", "bhai", "তুমি আসবা তো?", { emo: "worried" }),
      N(73, "আমি কইলাম,"), S(73, "bhai", "choto", "হ, রোজ যামু।", { emo: "forced-smile" }),
      N(74, "ও আবার জিগাইলো,"), S(74, "choto", "bhai", "আব্বাও আসবো?", { emo: "worried" }),
      N(75, "আমি কইলাম,"), S(75, "bhai", "choto", "সবাই আসবো।", { emo: "forced-smile" }),
      par(N(76), look("choto", "bhai", 90), emo("choto", "sad")),
      par(N(77), seq(walk("choto", { near: "bhai", gap: 110 }), par(walk("bhai", exitL(0)), seq(wait(14), walk("choto", exitL(1)))))),
    ],
  },
  // ── 13. leaving him at the hotel ──
  {
    key: "hotel-leave", title: "হোটেলের পিছনের ঘর", scene: "hotel", p0: 78, p1: 85,
    roles: [lok("mid-R"), bhai("mid", { hidden: true }), choto("mid", { hidden: true, bag: true })],
    beats: [
      par(enter("bhai", "right", "door"), enter("choto", "right", { near: "bhai", gap: 130 }), seq(N(78), N(79))),
      N(80, "কইলো,"), S(80, "lok", ["bhai", "choto"], "এইখানে থাকবো। ভয় পাওনের কিছু নাই।", { emo: "forced-smile", g: "open" }),
      par(N(81), emo("choto", "worried")),
      N(82, "আমি কইলাম,"), S(82, "bhai", "choto", "আমি বিকালে আবার আসুম।", { emo: "forced-smile" }),
      N(83, "ও কইলো,"), S(83, "choto", "bhai", "আজকেই?", { emo: "worried" }),
      N(84, "আমি কইলাম,"), S(84, "bhai", "choto", "হ, আজকেই।", { emo: "sad" }),
      par(N(85), walk("bhai", "right"), look("choto", "bhai", 120), emo("choto", "sad")),
    ],
  },
  {
    key: "clock", title: "বিকালটা আর আসে নাই", scene: "tea-stall", p0: 86, p1: 89,
    roles: [bhai("counter", { props: ["towel"] }), side("malik", "দোকানের মালিক", "uncle", "bench-L", { top: "#d6c8a8", build: "stocky", color: "#8a5a2c" }, { props: ["newspaper"] })],
    beats: [
      par(N(86), emo("bhai", "worried"), look("bhai", "sky", 100)),
      par(N(87), emo("bhai", "tired"), { t: "use", who: "bhai", kind: "wipe" }),
      par(N(88), react("malik", "shake", 50), emo("bhai", "sad")),
      par(N(89), walk("bhai", "street"), emo("bhai", "worried")),
    ],
  },
  // ── 14. he is gone ──
  {
    key: "gone", title: "ছোট ভাই নাই", scene: "hotel-empty", p0: 90, p1: 100,
    roles: [lok("mid-R"), bhai("mid", { hidden: true })],
    beats: [
      par(enter("bhai", "right", "door"), N(90)),
      N(91, "লোকটা কইলো,"), S(91, "lok", "bhai", "পোলাডা একটু আগে বাইরে গেছিল। তারপর আর ফেরে নাই।", { emo: "neutral" }),
      N(92, "আমি জিগাইলাম,"), S(92, "bhai", "lok", "কোথায় গেছে?", { emo: "worried" }),
      N(93, "কইলো,"), S(93, "lok", "bhai", "জানি না। হয়তো কোথাও খেলতে গেছে।", { emo: "irritated", g: "shrug" }),
      N(94, "আমি কইলাম,"), S(94, "bhai", "lok", "ও তো এই শহর চেনে না। কোথায় যাইবো?", { emo: "worried" }),
      N(95, "লোকটা বিরক্ত হইয়া কইলো,"), S(95, "lok", "bhai", "পোলা মানুষ। হারাইয়া গেলে আমি কী করমু?", { emo: "irritated" }),
      par(N(96), emo("bhai", "suspicious")),
      par(seq(N(97), N(98)), walk("bhai", "cot-front"), emo("bhai", "sad")),
      par(walk("bhai", "mid"), N(99, "আমি লোকটারে আবার জিগাইলাম,")),
      S(99, "bhai", "lok", "আমার ভাই কই?", { emo: "worried" }),
      N(100, "এইবার লোকটা রাগ কইরা কইলো,"),
      S(100, "lok", "bhai", "কইলাম তো জানি না। তোমরা গরিব মানুষ, পোলাপান সামলাইতে পারো না, আবার আমারে দোষ দাও!", { emo: "angry", g: "point" }),
    ],
  },
  // ── 15. telling Amma ──
  {
    key: "tell-amma", title: "‘ওরে পাওয়া যাইতেছে না’", scene: "rainy-home", p0: 101, p1: 111,
    roles: [amma("cot-edge"), bhai("mid", { props: ["cup"] })],
    beats: [
      par(walk("bhai", { near: "amma", gap: 300 }), N(101)),
      par(N(102), emo("bhai", "worried")),
      N(103, "কিন্তু রাতে আম্মা যখন জিগাইলো,"), S(103, "amma", "bhai", "ছোটটা কেমন আছে?", { emo: "worried" }),
      par(N(104), emo("bhai", "sad")),
      N(105, "কইলাম,"), S(105, "bhai", "amma", "ওরে পাওয়া যাইতেছে না।", { emo: "sad" }),
      par(N(106), emo("amma", "disbelief")),
      N(107, "আবার জিগাইলো,"), S(107, "amma", "bhai", "মানে?", { emo: "disbelief" }),
      N(108, "আমি কইলাম,"), S(108, "bhai", "amma", "হোটেলে নাই। লোকটা কইতেছে কোথাও চইলা গেছে।", { emo: "sad" }),
      par(N(109), { t: "drop", who: "bhai", prop: "cup" }, emo("amma", "angry")),
      N(110, "তারপর খালি কইলো,"), S(110, "amma", "bhai", "তুই ওরে আমার কাছ থিকা নিয়া গেছিলি কেন?", { emo: "angry", emo2: "sad", mix: 0.5 }),
      par(N(111), emo("bhai", "sad")),
    ],
  },
  {
    key: "closed-hotel", title: "হোটেল বন্ধ", scene: "lane-night", p0: 112, p1: 114,
    roles: [abba("lane-L"), side("dok", "দোকানদার", "chaiwala", "table-far", { top: "#c9c2b0", color: "#8e5aa8" }, { hidden: true })],
    beats: [
      par(walk("abba", "by-table"), enter("dok", "right", "table-far"), seq(N(112), N(113)), look("abba", "door", 120)),
      N(114, "পাশের দোকানদার কইলো,"),
      S(114, "dok", "abba", "মালিক দুইদিন ধইরা আসে না।", { emo: "neutral" }),
    ],
  },
  // ── 16. the police station ──
  {
    key: "thana", title: "থানা", scene: "thana", p0: 115, p1: 127,
    roles: [pol("desk"), abba("front-L", { hidden: true }), amma("front-M", { hidden: true }), bhai("bench")],
    beats: [
      par(enter("abba", "left", "front-L"), enter("amma", "left", "front-M"), seq(N(115), N(116), N(117))),
      N(118, "একজন জিগাইলো,"), S(118, "pol", "abba", "ছেলের বয়স কত?", { emo: "neutral" }),
      N(119, "আব্বা কইলো,"), S(119, "abba", "pol", "আট বছর।", { emo: "worried" }),
      N(120, "জিগাইলো,"), S(120, "pol", "abba", "পরনে কী আছিল?", { emo: "neutral" }),
      par(N(121), emo("abba", "sad"), emo("amma", "sad")),
      N(122, "আম্মা খালি কইলো,"), S(122, "amma", "pol", "নীল ব্যাগ আছিল।", { emo: "sad" }),
      par(N(123), emo("bhai", "sad")),
      N(124), N(125),
      par(N(126), { t: "write", who: "pol", dur: 90 }),
      par(N(127), emo("abba", "sad"), emo("amma", "sad"), emo("bhai", "sad")),
    ],
  },
  // ── 17. searching ──
  {
    key: "search-station", title: "খোঁজ — রেলস্টেশন", scene: "station-night", p0: 128, p1: 129,
    roles: [abba("plat-L", { hidden: true })],
    beats: [par(enter("abba", "left", "plat-C"), seq(N(128), N(129))), look("abba", "train", 60)],
    fade: true,
  },
  {
    key: "search-street", title: "খোঁজ — রাস্তা", scene: "street", p0: 130, p1: 136,
    roles: [amma("near-L", { hidden: true }), other("near-R", { hidden: true }), bhai("far-L")],
    beats: [
      par(seq(N(130), N(131)), walk("bhai", "far-R"), enter("amma", "left", "near-L"), enter("other", "right", "near-R")),
      par(walk("amma", { near: "other", gap: 210 }), N(132)),
      par(N(133), emo("amma", "surprised"), react("amma", "gasp", 30)),
      par(N(134), look("amma", "other", 60)),
      par(N(135), emo("amma", "sad")),
      par(walk("other", "right"), N(136), emo("other", "nervous")),
    ],
  },
  {
    key: "empty-pot", title: "ভাত রান্না হয় নাই", scene: "rainy-home", p0: 137, p1: 139,
    roles: [amma("cot-edge", { props: ["bowl"] }), abba("by-door")],
    beats: [
      par(N(137), emo("amma", "sad")),
      par(walk("abba", "door"), N(138)),
      par(N(139), emo("amma", "disappointed")),
    ],
  },
  {
    key: "tip", title: "স্টেশনের একটা ছেলে", scene: "station-night", p0: 140, p1: 143,
    roles: [abba("plat-L"), side("och", "অচেনা লোক", "uncle", "plat-R", { top: "#7a8f9a", color: "#4a5d8f" }, { hidden: true })],
    beats: [
      par(enter("och", "right", "plat-R"), seq(N(140), N(141, "একদিন একটা অচেনা লোক আব্বারে কইলো,"))),
      S(141, "och", "abba", "স্টেশনে একটা ছোট পোলা আছে। বয়স তোমার ছেলের মতো। কথা বললে গ্রামের টান পাওয়া যায়।", { emo: "neutral", g: "explain" }),
      par(N(142), emo("abba", "surprised")),
      par(N(143), walk("abba", "left")),
    ],
  },
  {
    key: "midnight", title: "‘পাই নাই’", scene: "rainy-home", p0: 144, p1: 146,
    roles: [amma("cot-edge"), abba("by-door", { hidden: true })],
    beats: [
      par(enter("abba", "door", "by-door"), N(144, "ফিরা আইসা বললো,")),
      S(144, "abba", "amma", "পাই নাই।", { emo: "tired" }),
      par(N(145), emo("amma", "sad")),
      par(N(146), look("amma", "door", 120)),
    ],
  },
  // ── 18. years of grief ──
  {
    key: "years", title: "নীল ব্যাগটা আম্মা ফেলে দেয় নাই", scene: "rainy-home", p0: 147, p1: 150,
    roles: [amma("cot-edge", { props: ["bag"] }), abba("by-door", { hidden: true, props: ["basket"] })],
    beats: [par(enter("abba", "door", "mid"), N(147)), par(N(148), emo("amma", "tired"), emo("abba", "tired")), par(N(149), emo("amma", "sad")), par(N(150), emo("amma", "sad"))],
  },
  {
    key: "notebook", title: "আমাগো বাড়ি", scene: "rainy-home", p0: 151, p1: 158,
    roles: [bhai("mid", { props: ["notebook"] })],
    beats: [par(N(151), emo("bhai", "neutral")), N(152), N(153), par(N(154), emo("bhai", "sad")), N(155), N(156), N(157), par(N(158), emo("bhai", "tired"))],
  },
  // ── 19. years later ──
  {
    key: "grown", title: "বছর কাইটা গেল", scene: "rainy-home", p0: 159, p1: 165,
    roles: [bhaiA("mid"), amma("cot-edge", { old: true, props: ["towel"] }), abba("by-door", { old: true, props: ["stick"] })],
    beats: [
      par(N(159), walk("bhai", { near: "amma", gap: 330 })),
      par(N(160), emo("amma", "sad")),
      N(161, "আমি জিগাই,"), S(161, "bhai", "amma", "এইটা কার?", { emo: "worried" }),
      par(N(162), emo("amma", "sad")),
      N(163, "একবার আব্বারে কইছিলাম,"), S(163, "bhai", "abba", "ছোট ভাই যদি আর কোনোদিন না ফেরে?", { emo: "sad" }),
      N(164, "আব্বা আমার দিকে চাইয়া কইছিল,"), S(164, "abba", "bhai", "নদী যত দূরেই নেয়, মানুষ যদি বাঁচে, কোনোদিন না কোনোদিন ঠিকানা খুঁজে পায়।", { emo: "tired", g: "open" }),
      par(N(165), emo("bhai", "sad")),
    ],
  },
  {
    key: "station-kids", title: "স্টেশনের ছেলেরা", scene: "station", p0: 166, p1: 168,
    roles: [
      bhaiA("shop"),
      side("k1", "ছেলে", "boyChild", "plat-C", { top: "#6a8fb0", skin: "#8a5a3a", color: "#4a78b8" }, { hidden: true, props: ["bag"] }),
      side("k2", "ছেলে", "teenBoy", "plat-C", { top: "#c46a3a", skin: "#9a6a43", color: "#c46a3a" }, { hidden: true, props: ["basket"] }),
      side("k3", "ছেলে", "boyChild", "plat-C", { top: "#7f9a55", skin: "#a87a52", color: "#5a8f5a" }, { hidden: true, props: ["tray"] }),
    ],
    beats: [
      par(N(166), emo("bhai", "tired")),
      par(enter("k1", "left", "plat-L"), enter("k2", "right", "plat-R"), N(167)),
      par(walk("k1", "right"), walk("k2", "left"), enter("k3", "left", "plat-C"), N(168), look("bhai", "k3", 80)),
    ],
  },
  {
    key: "encounter", title: "‘ভাই, একটা ব্যাগ ধরবেন?’", scene: "station", p0: 169, p1: 188,
    roles: [bhaiA("shop", { props: ["plate"] }), boy("plat-L", { hidden: true })],
    beats: [
      par(enter("boy", "left", { near: "bhai", gap: 330 }), N(169)),
      N(170, "কইলো,"), S(170, "boy", "bhai", "ভাই, একটা ব্যাগ ধরবেন?", { emo: "neutral" }),
      par(N(171), look("bhai", "boy", 80)),
      par(N(172), emo("bhai", "sad")),
      N(173, "তবুও জিগাইলাম,"), S(173, "bhai", "boy", "তোমার বাড়ি কই?", { emo: "worried" }),
      N(174, "ছেলেটা বললো,"), S(174, "boy", "bhai", "জানি না।", { emo: "neutral" }),
      N(175, "আমি আবার জিগাইলাম,"), S(175, "bhai", "boy", "গ্রামের নাম জানো না?", { emo: "worried" }),
      N(176, "ও কইলো,"), S(176, "boy", "bhai", "ছোটবেলায় কোথায় আছিলাম মনে নাই। এইখানেই থাকি।", { emo: "tired", g: "shrug" }),
      par(N(177), emo("bhai", "sad")),
      par({ t: "give", from: "bhai", to: "boy", prop: "plate" }, N(178)),
      par(N(179, "ছেলেটা খাইতে খাইতে জিগাইলো,"), { t: "eat", who: "boy", bites: 2 }),
      S(179, "boy", "bhai", "ভাই, আপনার ভাই আছে?", { emo: "neutral" }),
      N(180, "আমি কইলাম,"), S(180, "bhai", "boy", "হ।", { emo: "sad" }),
      N(181, "কইলো,"), S(181, "boy", "bhai", "কোথায়?", { emo: "neutral" }),
      par(N(182), emo("bhai", "sad")),
      N(183, "তারপর কইলাম,"), S(183, "bhai", "boy", "অনেক দিন ধইরা খুঁজি।", { emo: "sad" }),
      par(N(184), emo("boy", "shy")),
      par(N(185), emo("boy", "neutral")),
      N(186, "আমি কইলাম,"), S(186, "bhai", "boy", "যাও, তোমার কাম করো।", { emo: "forced-smile" }),
      par(walk("boy", "left"), N(187)),
      par(N(188), look("bhai", "boy", 160), emo("bhai", "sad")),
    ],
  },
  // ── 20. the phone call (hard cuts between two homes) ──
  {
    key: "call-1", title: "ফোন — ভাইয়া", scene: "flat", p0: 189, p1: 190, fade: false,
    roles: [bhaiA("sofa-M", { props: ["phone"] })],
    beats: [par(N(189), emo("bhai", "tired")), N(190, "কইলাম,"), S(190, "bhai", [], "আম্মা, ছোট ভাইয়ের খাতাটা এখনো আছে?", { emo: "worried" })],
  },
  {
    key: "call-2", title: "ফোন — আম্মা", scene: "rainy-home", p0: 191, p1: 191, fade: false,
    roles: [amma("cot-edge", { old: true, props: ["phone"] })],
    beats: [N(191, "আম্মা কইলো,"), S(191, "amma", [], "আছে।", { emo: "sad" })],
  },
  {
    key: "call-3", title: "ফোন — ভাইয়া", scene: "flat", p0: 192, p1: 192, fade: false,
    roles: [bhaiA("sofa-M", { props: ["phone"] })],
    beats: [N(192, "আমি কইলাম,"), S(192, "bhai", [], "ফালাইয়া দিয়ো না।", { emo: "sad" })],
  },
  {
    key: "call-4", title: "ফোন — আম্মা", scene: "rainy-home", p0: 193, p1: 193, fade: false,
    roles: [amma("cot-edge", { old: true, props: ["phone"] })],
    beats: [N(193, "আম্মা কইলো,"), S(193, "amma", [], "ওইটা কি আর ফালাইতে পারমু বাবা?", { emo: "sad" })],
  },
  {
    key: "call-5", title: "চুপ", scene: "flat", p0: 194, p1: 194, fade: "out",
    roles: [bhaiA("sofa-M", { props: ["phone"] })],
    beats: [par(N(194), emo("bhai", "sad"))],
  },
  // ── 21. the memory ──
  {
    key: "memory", title: "আমগাছ, টিনের ঘর, নদী", scene: "village", p0: 195, p1: 199,
    roles: [bhai("yard-center"), choto("pidi", { props: ["stick"] })],
    beats: [
      par(N(195), react("choto", "nod", 30)),
      N(196, "একদিন আমি ওরে জিগাইছিলাম,"), S(196, "bhai", "choto", "তুই সব ছবিতে নদী আঁকস কেন?", { emo: "happy" }),
      N(197, "ও কইছিল,"), S(197, "choto", "bhai", "নদী না থাকলে আমাগো বাড়ি কই থাকবো?", { emo: "happy", g: "explain" }),
      par(N(198), emo("bhai", "sad")),
      par(N(199), emo("choto", "happy")),
    ],
  },
  {
    key: "ending", title: "সেই বিকালটা", scene: "station", p0: 200, p1: 205,
    roles: [bhaiA("plat-L")],
    beats: [par(N(200), walk("bhai", "plat-C")), par(N(201), emo("bhai", "sad")), par(N(202), walk("bhai", "bench")), N(203), N(204), par(N(205), emo("bhai", "sad"))],
  },
  {
    key: "question", title: "আপনার জীবনে এমন কেউ?", scene: "station-night", p0: 206, p1: 207,
    roles: [bhaiA("bench")],
    beats: [par(N(206), emo("bhai", "sad")), N(207)],
  },
];
