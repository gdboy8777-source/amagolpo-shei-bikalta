import { useMemo, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { Film } from "./film/Film";
import { ALIGN, FPS, H, W, buildFilm, subtitleRows, toSRT } from "./film/build";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const REPO = "https://github.com/gdboy8777-source/amagolpo-shei-bikalta";

export default function App() {
  const ref = useRef<PlayerRef>(null);
  const built = useMemo(() => buildFilm(), []);
  const [active, setActive] = useState(0);

  const downloadSrt = () => {
    const blob = new Blob(["\ufeff" + toSRT(subtitleRows())], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "amagolpo-shei-bikalta.srt";
    a.click();
  };

  return (
    <div className="min-h-screen bg-[#120d1c] text-[#fff3df]">
      <header className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-3 px-5 pt-6 pb-4">
        <div>
          <div className="text-sm font-semibold tracking-widest text-[#e3a83b]">আমাগোল্প · AMAGOLPO</div>
          <h1 className="text-3xl font-bold leading-tight md:text-4xl">সেই বিকালটা</h1>
          <p className="mt-1 text-sm text-[#d9c9b5]">Remotion 2D animation · 1920×1080 · {fmt(built.total / FPS)} · narration-synced</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <button onClick={downloadSrt} className="rounded-full border-2 border-[#e3a83b] px-4 py-2 font-semibold hover:bg-[#e3a83b] hover:text-[#2b1d33]">
            ⬇ সাবটাইটেল (.srt)
          </button>
          <a href={REPO} target="_blank" rel="noreferrer" className="rounded-full border-2 border-[#5b4a72] px-4 py-2 font-semibold hover:bg-[#5b4a72]">
            GitHub repo · Actions render
          </a>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 px-5 pb-12 lg:grid-cols-[1fr_340px]">
        <section>
          <div className="overflow-hidden rounded-2xl border-4 border-[#2b1d33] bg-black shadow-2xl shadow-black/60">
            <Player
              ref={ref}
              component={Film}
              durationInFrames={built.total}
              fps={FPS}
              compositionWidth={W}
              compositionHeight={H}
              controls
              allowFullscreen
              clickToPlay
              doubleClickToFullscreen
              acknowledgeRemotionLicense
              style={{ width: "100%", aspectRatio: `${W} / ${H}` }}
              inputProps={{ audio: true }}
              initialFrame={0}
              numberOfSharedAudioTags={4}
            />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#d9c9b5]">
            পুরো ছবিটি বর্ণনার অডিও (master timeline) অনুযায়ী চলে। ব্যাকগ্রাউন্ড মিউজিক বর্ণনার চেয়ে প্রায় ৩০ ডেসিবেল নিচে, কথার সময় আরও নেমে যায়। সাবটাইটেল ভিডিওতে বসানো নেই — আলাদা .srt ফাইল।
          </p>
        </section>

        <aside className="rounded-2xl border-2 border-[#2b1d33] bg-[#1a1328] p-3">
          <h2 className="px-2 pb-2 text-lg font-bold text-[#e3a83b]">দৃশ্য-তালিকা (Storyboard)</h2>
          <ol className="max-h-[560px] space-y-1 overflow-auto pr-1">
            {built.chapters.map((c, i) => (
              <li key={c.def.key}>
                <button
                  onClick={() => {
                    setActive(i);
                    ref.current?.seekTo(c.start);
                    ref.current?.play();
                  }}
                  className={`w-full rounded-lg px-3 py-2 text-left transition ${active === i ? "bg-[#e3a83b] text-[#2b1d33]" : "hover:bg-[#2b1d33]"}`}
                >
                  <div className="flex items-center justify-between text-xs opacity-80">
                    <span>
                      {String(i + 1).padStart(2, "0")} · {fmt(c.start / FPS)}
                    </span>
                    <span>{c.def.scene}</span>
                  </div>
                  <div className="text-[15px] font-semibold leading-snug">{c.def.title}</div>
                  <div className="line-clamp-1 text-xs opacity-75">{ALIGN[c.def.p0].text}</div>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </main>
    </div>
  );
}
