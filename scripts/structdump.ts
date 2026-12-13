import { buildFilm, FPS } from "../src/film/build";
import type { Action } from "../src/engine/types";
const { chapters } = buildFilm();
const only = process.argv[2];
for (const c of chapters) {
  if (only && c.def.key !== only) continue;
  const cues = c.tl.audio!.cues;
  let ci = 0;
  console.log(`\n=== ${c.def.key} len=${(c.len / FPS).toFixed(1)}s tl=${(c.tl.duration / FPS).toFixed(1)}s`);
  const f = (x: number) => (x / FPS).toFixed(1);
  const show = (a: Action, d: number) => {
    const pad = " ".repeat(d * 2);
    if (a.t === "par" || a.t === "seq") {
      console.log(pad + a.t);
      a.actions.forEach((x) => show(x, d + 1));
    } else if (a.t === "narrate" || a.t === "say") {
      const cu = cues[ci++];
      console.log(`${pad}${a.t === "say" ? "S:" + a.who : "N"} p${a.p} [${f(cu.start)}-${f(cu.end)}] ${a.text.slice(0, 28)}`);
    } else console.log(`${pad}${a.t} ${(a as any).who ?? ""} ${JSON.stringify((a as any).to ?? (a as any).frames ?? (a as any).name ?? "")}`);
  };
  c.def.beats.forEach((b) => show(b, 1));
}
