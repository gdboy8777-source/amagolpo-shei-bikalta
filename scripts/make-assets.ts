import { writeFileSync, mkdirSync } from "node:fs";
import { buildFilm, subtitleRows, toSRT, FPS, ALIGN } from "../src/film/build";
mkdirSync("public/subtitles", { recursive: true });
const srt = "\ufeff" + toSRT(subtitleRows());
writeFileSync("public/subtitles/amagolpo-shei-bikalta.srt", srt);
const { chapters, total } = buildFilm();
const t = (f: number) => `${Math.floor(f / FPS / 60)}:${String(Math.floor((f / FPS) % 60)).padStart(2, "0")}`;
let md = `# সেই বিকালটা — Storyboard\n\nTotal: ${t(total)} @ ${FPS}fps, 1920×1080. Narration is the master timeline; every chapter below is laid on the detected speech of its paragraphs.\n\n| # | time | scene | cast | beats / paragraphs |\n|---|------|-------|------|--------------------|\n`;
chapters.forEach((c, i) => {
  md += `| ${i + 1} | ${t(c.start)}–${t(c.start + c.len)} | ${c.def.scene} | ${c.def.roles.map((r) => r.name).join(", ")} | **${c.def.title}** — p${c.def.p0}–p${c.def.p1}: ${ALIGN[c.def.p0].text.slice(0, 60)}… |\n`;
});
md += `\n## Cut-aways\n\nbamboo poles vs river (p14–15), neighbour's house collapses (p19), Eid photograph (p116–117), blue bag & books (p149–150), the notebook drawing (p152–153), river takes the house / city takes the boy (p155–157), closing question card (p206–207), dirt drawing with a stick (p7).\n`;
writeFileSync("STORYBOARD.md", md);
console.log("subtitles:", subtitleRows().length, "rows");
