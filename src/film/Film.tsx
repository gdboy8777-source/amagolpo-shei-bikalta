import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, getRemotionEnvironment, interpolate, staticFile, useCurrentFrame } from "remotion";
import { EpisodeFrame } from "../engine/Episode";
import { INSERTS, MUSIC_GAIN, buildFilm, insertRange, speechWindows, FPS, TAIL_S, NARRATION_S, type InsertId } from "./build";
import { BagInsert, CollapseInsert, DirtDrawingInsert, EndCardInsert, NotebookInsert, OutroCard, PhotoInsert, PolesInsert, RiverTakesInsert, TitleCard } from "./inserts";

const url = (name: string) => (getRemotionEnvironment().isRendering ? staticFile(name) : name);

const COMPONENTS: Record<InsertId, React.FC<{ t: number; f: number }>> = {
  poles: PolesInsert,
  collapse: CollapseInsert,
  photo: PhotoInsert,
  notebook: NotebookInsert,
  dirt: DirtDrawingInsert,
  bag: BagInsert,
  rivertakes: RiverTakesInsert,
  endcard: EndCardInsert,
};

const ChapterView: React.FC<{ index: number }> = ({ index }) => {
  const f = useCurrentFrame();
  const { chapters } = buildFilm();
  const c = chapters[index];
  const mode = c.def.fade;
  const fin = mode === false || mode === "out" ? 1 : interpolate(f, [0, 9], [0, 1], { extrapolateRight: "clamp" });
  const fout = mode === false ? 1 : interpolate(f, [c.len - 14, c.len - 1], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fin * fout }}>
      <EpisodeFrame tl={c.tl} f={f} handheld={0.45} bubbles boil grain debug={false} fade={false} />
    </AbsoluteFill>
  );
};

const InsertView: React.FC<{ id: InsertId; len: number }> = ({ id, len }) => {
  const f = useCurrentFrame();
  const C = COMPONENTS[id];
  const fadeOut = id === "endcard" ? 1 : interpolate(f, [len - 14, len - 1], [1, 0], { extrapolateLeft: "clamp" });
  const o = interpolate(f, [0, 14], [0, 1], { extrapolateRight: "clamp" }) * fadeOut;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <C t={Math.min(1, f / Math.max(1, len - 1))} f={f} />
    </AbsoluteFill>
  );
};

/** narration = master; music far below it and ducked while someone is speaking */
export const musicVolume = (windows: { a: number; b: number }[]) => (f: number) => {
  let duck = 1;
  for (const w of windows) {
    if (f >= w.a - 10 && f <= w.b + 20) {
      duck = 0.7;
      break;
    }
  }
  const total = (NARRATION_S + TAIL_S) * FPS;
  const fade = interpolate(f, [0, 90, total - 150, total], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return MUSIC_GAIN * duck * fade;
};

export const Film: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const { chapters, total } = useMemo(() => buildFilm(), []);
  const windows = useMemo(speechWindows, []);
  const vol = useMemo(() => musicVolume(windows), [windows]);
  return (
    <AbsoluteFill style={{ background: "#0d0a16" }}>
      {chapters.map((c, i) => (
        <Sequence key={c.def.key} from={c.start} durationInFrames={c.len} name={c.def.key}>
          <ChapterView index={i} />
        </Sequence>
      ))}
      {INSERTS.map((ins) => {
        const r = insertRange(ins);
        return (
          <Sequence key={ins.id} from={r.from} durationInFrames={r.len} name={"insert-" + ins.id}>
            <InsertView id={ins.id} len={r.len} />
          </Sequence>
        );
      })}
      <Sequence from={6} durationInFrames={190} name="title">
        <TitleCardWrap />
      </Sequence>
      <Sequence from={total - Math.round(3.4 * FPS)} durationInFrames={Math.round(3.4 * FPS)} name="outro">
        <OutroWrap len={Math.round(3.4 * FPS)} />
      </Sequence>
      {audio && <Audio src={url("audio/narration.mp3")} volume={1} />}
      {audio && <Audio src={url("audio/music.mp3")} volume={vol} loop />}
    </AbsoluteFill>
  );
};

const TitleCardWrap: React.FC = () => {
  const f = useCurrentFrame();
  return <TitleCard f={f} dur={190} />;
};
const OutroWrap: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  return <OutroCard f={f} dur={len} />;
};
