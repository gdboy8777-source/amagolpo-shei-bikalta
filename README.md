# সেই বিকালটা — Amagolpo (Remotion)

A code-based 2D animated film (React + SVG, Remotion) for the Bengali channel **Amagolpo**.
The supplied narration is the **master timeline**: `src/film/align.json` holds the detected speech window of every
paragraph, and every chapter in `src/film/chapters.ts` is laid on those windows (speech bubbles, gestures, cut-aways).

* Style foundation: the "ছায়া-কাট Studio" engine (`src/engine`) – same characters, rigs, speech bubbles, camera, boil/grain look.
* New story-specific designs: village home with mango tree/bamboo/river, railway station, thana, hotel back-room, night scenes (`src/engine/scenes/story.tsx`) and eight cut-away illustrations (`src/film/inserts.tsx`).
* Subtitles are **not** burned in – `public/subtitles/amagolpo-shei-bikalta.srt`.
* Storyboard: `STORYBOARD.md`.

## Rendering (GitHub Actions only)
Workflow `.github/workflows/render.yml`: plan → QA/typecheck → review stills → 24 parallel chunk renders → join + audio mix → release.
Audio mix (ffmpeg): narration is the reference; music is x0.0115 (≈ −30 dB vs narration RMS) and sidechain-ducked under speech; final loudnorm −16 LUFS.
The release step uses the repository secret `GH_TOKEN` (never committed).

## Dev
`npm run dev` – browser preview (Remotion Player). `npx tsx scripts/check.ts` – compiles every chapter and prints staging/sync issues.
