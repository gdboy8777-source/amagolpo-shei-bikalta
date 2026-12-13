// prints the chunk matrix for the render job: node scripts/plan.mjs <chunks>
import { execSync } from "node:child_process";
const chunks = Number(process.argv[2] || 24);
const out = execSync("npx tsx scripts/frames.ts", { encoding: "utf8" }).trim().split("\n").pop();
const total = Number(out);
const per = Math.ceil(total / chunks);
const include = [];
for (let i = 0; i < chunks; i++) {
  const a = i * per;
  const b = Math.min(total - 1, a + per - 1);
  if (a <= b) include.push({ id: String(i).padStart(2, "0"), a, b });
}
console.log(JSON.stringify({ include }));
