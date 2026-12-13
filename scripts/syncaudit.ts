import { buildFilm, flatten, ALIGN, WORDS, FPS } from "../src/film/build";
const { chapters } = buildFilm();
let bad = 0, total = 0;
for (const c of chapters) {
  const items = flatten(c.def.beats);
  const cues = c.tl.audio!.cues;
  const rec = [
    ...c.tl.narr.map((n) => ({ f0: n.f0, text: n.text })),
    ...c.tl.lines.map((l) => ({ f0: l.start, text: l.text })),
  ];
  // tl items resolved to a cue index by start frame
  items.forEach((it, k) => {
    total++;
    const r = rec.find((x) => x.f0 === cues[k].start);
    const ok = r && r.text.replace(/\s/g, "") === it.text.replace(/\s/g, "");
    const w = ALIGN[it.p];
    const a = (c.start + cues[k].start) / FPS, b = (c.start + cues[k].end) / FPS;
    const out = a < w.s - 0.05 || b > w.e + 0.1;
    if (!ok || out) { bad++; console.log(!ok ? "MISMATCH" : "WINDOW", c.def.key, k, "p" + it.p, it.text.slice(0, 20), "→", r?.text.slice(0, 20)); }
  });
  if (rec.length !== items.length) console.log("COUNT", c.def.key, rec.length, items.length);
}
console.log("items", total, "bad", bad);
const aligned = WORDS.filter((w) => w && w.length).length;
console.log(`forced-aligned paragraphs: ${aligned}/${ALIGN.length}`);
process.exit(bad ? 1 : 0);
