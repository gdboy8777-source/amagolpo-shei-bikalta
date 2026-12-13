// Renders review stills with one bundle + one browser (fast): node scripts/stills-render.mjs
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";

const frames = JSON.parse(execSync("npx tsx scripts/stills.ts", { encoding: "utf8" }).trim().split("\n").pop());
mkdirSync("out/stills", { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/remotion/index.ts"), publicDir: path.resolve("public") });
const browser = await openBrowser("chrome", { chromiumOptions: {} });
const inputProps = { audio: false };
const comp = await selectComposition({ serveUrl, id: "Amagolpo", inputProps, puppeteerInstance: browser });
for (const f of frames) {
  await renderStill({ composition: comp, serveUrl, frame: f, output: `out/stills/f${String(f).padStart(5, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 85, inputProps, puppeteerInstance: browser });
  console.log("still", f);
}
await browser.close({ silent: false });
