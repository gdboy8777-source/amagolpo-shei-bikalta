// usage: node thumbnails/render.mjs <compId> <outDir> <scale> [jsonPropsList]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
const [comp, outDir, scale = "1", propsJson = "[]"] = process.argv.slice(2);
const list = JSON.parse(propsJson);
mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("thumbnails/index.ts"), publicDir: path.resolve("public") });
const browser = await openBrowser("chrome", {});
for (const item of list) {
  const { name, ...inputProps } = item;
  const c = await selectComposition({ serveUrl, id: item.comp ?? comp, inputProps, puppeteerInstance: browser });
  const png = name.endsWith(".png");
  await renderStill({ composition: c, serveUrl, frame: 0, output: path.join(outDir, name), imageFormat: png ? "png" : "jpeg", jpegQuality: 92, scale: Number(scale), inputProps, puppeteerInstance: browser });
  console.log("ok", name);
}
await browser.close({ silent: false });
