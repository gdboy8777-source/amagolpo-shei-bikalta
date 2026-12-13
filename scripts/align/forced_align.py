"""GLOBAL word-level forced alignment of the whole narration (MMS_FA + uroman).
The complete script (all paragraphs) is aligned against the complete audio in one CTC pass, so a paragraph window can
never "steal" words from its neighbour. Output: words.json = list (per paragraph) of {w, s, e, sc}.
python scripts/align/forced_align.py assets/source/narration.wav src/film/align.json out/words.json
"""
import json, re, sys, wave
import numpy as np
import torch, torchaudio
import uroman as ur

wav_path, align_path, out_path = sys.argv[1:4]
torch.set_num_threads(4)
bundle = torchaudio.pipelines.MMS_FA
model = bundle.get_model(with_star=False).eval()
D = bundle.get_dict(star=None)
SR = bundle.sample_rate  # 16000, model stride 320 samples = 20 ms

w = wave.open(wav_path)
sr0 = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768.0
wav = torchaudio.functional.resample(torch.from_numpy(x)[None], sr0, SR)
dur = wav.shape[1] / SR
print("audio seconds", dur, flush=True)

# ── emissions in 30 s chunks with 2 s context on both sides ──
CH, CTX = 30, 2
parts = []
for c in range(0, int(np.ceil(dur)), CH):
    a = max(0, c - CTX)
    b = min(dur, c + CH + CTX)
    seg = wav[:, int(a * SR): int(b * SR)]
    with torch.inference_mode():
        em, _ = model(seg)
        em = torch.log_softmax(em, dim=-1)[0]
    f0 = int(round((c - a) * 50))
    f1 = f0 + CH * 50
    parts.append(em[f0:f1])
    print("emission chunk", c, flush=True)
emission = torch.cat(parts, 0)[None]
print("emission", tuple(emission.shape), flush=True)

# ── script → tokens ──
align = json.load(open(align_path))
U = ur.Uroman()
PUNCT = "।,?!‘’“”\"'…-—.;:"
words, rom, owner = [], [], []
for pi, para in enumerate(align):
    for w_ in para["text"].split():
        c_ = w_.strip(PUNCT)
        if not c_:
            continue
        r = re.sub(r"[^a-z']", "", U.romanize_string(c_, lcode="ben").lower())
        if not r:
            r = "a"  # never drop a word: keeps the paragraph/word bookkeeping exact
        words.append(w_)
        rom.append(r)
        owner.append(pi)
toks = [[D[c] for c in r] for r in rom]
flat = [t for ws in toks for t in ws]
print("words", len(words), "tokens", len(flat), "frames", emission.shape[1], flush=True)
targets = torch.tensor([flat], dtype=torch.int32)
ali, scores = torchaudio.functional.forced_align(emission, targets, blank=0)
spans = torchaudio.functional.merge_tokens(ali[0], scores[0].exp())
assert len(spans) == len(flat), (len(spans), len(flat))
out = [[] for _ in align]
k = 0
for wi, ws in enumerate(toks):
    sp = spans[k: k + len(ws)]
    k += len(ws)
    out[owner[wi]].append({"w": words[wi], "s": round(sp[0].start * 0.02, 3), "e": round((sp[-1].end) * 0.02, 3), "sc": round(float(np.mean([s.score for s in sp])), 3)})
json.dump(out, open(out_path, "w"), ensure_ascii=False)
print("done", sum(len(o) for o in out))
