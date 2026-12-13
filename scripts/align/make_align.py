"""Rebuild src/film/align.json (paragraph speech windows + pauses) from the forced-aligned words and the audio energy.
python scripts/align/make_align.py assets/source/narration.wav src/film/words.json src/film/align.json
"""
import json, sys, wave
import numpy as np

wav_path, words_path, align_path = sys.argv[1:4]
W = json.load(open(words_path))
A = json.load(open(align_path))
w = wave.open(wav_path)
sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768.0
hop = int(sr * 0.01)
n = len(x) // hop
rms = np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1))
db = 20 * np.log10(rms + 1e-7)
THR = -50.0
sp = db > THR

def onset(t):  # walk back from a word start to where the voice really begins
    i = int(t * 100)
    lim = max(0, i - 60)
    while i > lim and sp[i - 1]:
        i -= 1
    return i / 100

def offset(t, hard):  # walk forward from a word end to where the voice really stops
    i = int(t * 100)
    lim = min(n - 1, i + 90, int(hard * 100))
    while i < lim and sp[i]:
        i += 1
    return i / 100

out = []
for pi, (para, words) in enumerate(zip(A, W)):
    s0, e0 = words[0]["s"], words[-1]["e"]
    nxt = W[pi + 1][0]["s"] if pi + 1 < len(W) else 1e9
    s = onset(s0)
    e = offset(e0, nxt - 0.02)
    # pauses inside the window (>= 0.12 s of silence)
    gaps = []
    i = int(s * 100)
    j = int(e * 100)
    k = i
    while k < j:
        if not sp[k]:
            m = k
            while m < j and not sp[m]:
                m += 1
            if (m - k) >= 12 and k > i + 3 and m < j - 3:
                gaps.append([round(k / 100, 2), round(m / 100, 2)])
            k = m
        else:
            k += 1
    out.append({"s": round(s, 2), "e": round(e, 2), "text": para["text"], "gaps": gaps})
# paragraphs must not overlap: cut at the quietest instant between the two paragraphs' words
for i in range(len(out) - 1):
    a, b = out[i], out[i + 1]
    if a["e"] > b["s"] - 0.01:
        lo = int(W[i][-1]["e"] * 100)
        hi = max(lo + 1, int(W[i + 1][0]["s"] * 100))
        cut = (lo + int(np.argmin(db[lo:hi + 1]))) / 100
        a["e"] = round(max(a["s"] + 0.2, cut - 0.01), 2)
        b["s"] = round(cut + 0.01, 2)
# recompute pauses after the cuts
for o in out:
    o["gaps"] = [g for g in o["gaps"] if g[0] > o["s"] and g[1] < o["e"]]
json.dump(out, open(align_path, "w"), ensure_ascii=False)
d = [(abs(o["s"] - a["s"]), abs(o["e"] - a["e"])) for o, a in zip(out, A)]
d = np.array(d)
print("changed start>0.15:", int((d[:, 0] > 0.15).sum()), "end>0.15:", int((d[:, 1] > 0.15).sum()), "max", d.max(0))
