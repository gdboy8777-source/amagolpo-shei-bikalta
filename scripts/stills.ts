import { buildFilm, FPS } from "../src/film/build";
const { chapters } = buildFilm();
// a review frame ~40% into every chapter (after bubbles have appeared) + a few insert moments
const frames = chapters.map((c) => c.start + Math.min(c.len - 5, Math.round(c.len * 0.42)));
[110, 100, 125, 560, 714, 726, 730, 945].forEach((s) => frames.push(Math.round(s * FPS)));
console.log(JSON.stringify([...new Set(frames)].sort((a, b) => a - b)));
