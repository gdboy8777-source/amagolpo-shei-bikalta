import { buildFilm, FPS } from "../src/film/build";
const { chapters } = buildFilm();
let n = 0, sum = 0;
for (const c of chapters) {
  const d = c.tl.sync.filter((s) => s.drift > 12);
  d.forEach((s) => { n++; sum += s.drift; console.log(c.def.key.padEnd(14), "@" + ((c.start + s.frame) / FPS).toFixed(1) + "s", "late", (s.drift / FPS).toFixed(2) + "s", s.what); });
}
console.log("late items", n, "avg", (sum / Math.max(1, n) / FPS).toFixed(2));
