import { buildFilm, FPS } from "../src/film/build";
import { frameOf } from "../src/engine/perform";
const { chapters, total } = buildFilm();
console.log("total frames", total, (total / FPS / 60).toFixed(2), "min");
let bad = 0;
for (const c of chapters) {
  const tl = c.tl;
  const iss = tl.issues.filter((i) => i.level === "error" || i.level === "warn");
  const drift = tl.sync.filter((s) => s.drift > 6);
  console.log(`${c.def.key.padEnd(16)} ${c.def.scene.padEnd(14)} len=${(c.len / FPS).toFixed(1)}s dur=${(tl.duration / FPS).toFixed(1)}s issues=${iss.length} drift=${drift.length}`);
  iss.forEach((i) => console.log("   ", i.level, i.msg));
  drift.slice(0, 3).forEach((s) => console.log("    drift", s.what, s.drift));
  if (tl.duration > c.len + 2) console.log("    !! timeline longer than chapter", tl.duration, c.len);
  bad += iss.length;
  try { frameOf(tl, Math.min(c.len - 1, 200)); } catch (e) { console.log("    frameOf error", (e as Error).message); }
}
console.log("issues", bad);
