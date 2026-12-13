# Thumbnails — সেই বিকালটা

10 code-based YouTube thumbnails (1280×720 JPG), built from the film's own characters, scenes and cut-aways (Remotion stills).

| file | hook |
|------|------|
| T01 | আমি ওরে হারাই নাই! |
| T02 | গিয়ে দেখি… ছোট ভাই নাই! |
| T03 | হোটেলের চাকরি! নাকি ফাঁদ? |
| T04 | “ভাইয়া, আমি তোমার লগে থাকমু” |
| T05 | মাঝরাতে! ঘর গেল নদীতে |
| T06 | একটাই ছবি ছিল! |
| T07 | সেদিন আম্মা ভাত রান্না করে নাই |
| T08 | “ভাই, একটা ব্যাগ ধরবেন?” |
| T09 | স্কুল ছাইড়া চায়ের দোকানে! |
| T10 | নীল ব্যাগটা আম্মা ফেলে দেয় নাই! |

Ready images: `thumbnails/output/`.

## Re-render
```
npm ci
node thumbnails/render.mjs T01 thumbnails/output 0.6666667 '[{"name":"T01.jpg","comp":"T01"}]'
```
(all ten: see `.github/workflows/thumbnails.yml`, or run workflow "Render thumbnails").

Designs live in `designs.tsx` (film frame, camera, forced expression, headline, tag); building blocks in `kit.tsx`, `Shot.tsx`, `Insert.tsx`.
