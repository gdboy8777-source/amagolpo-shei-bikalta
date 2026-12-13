"""Word-level forced alignment of the narration (MMS_FA + uroman).
Writes words.json: for every paragraph of src/film/align.json a list of {w, s, e} (seconds on the narration timeline).
Run in CI (needs ~3 GB RAM): python scripts/align/forced_align.py assets/source/narration.wav src/film/align.json out/words.json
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
SR = bundle.sample_rate

w = wave.open(wav_path)
sr0 = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768.0
wav = torch.from_numpy(x)[None]
wav = torchaudio.functional.resample(wav, sr0, SR)
dur = wav.shape[1] / SR
align = json.load(open(align_path))
U = ur.Uroman()
PUNCT = "।,?!‘’“”\"'…-—.;:"

def clean(word):
    return word.strip(PUNCT)

out = []
for pi, para in enumerate(align):
    words = [w_ for w_ in para["text"].split() if clean(w_)]
    rom = []
    for w_ in words:
        r = U.romanize_string(clean(w_), lcode="ben").lower()
        r = re.sub(r"[^a-z']", "", r)
        rom.append(r)
    a = max(0.0, para["s"] - 0.35)
    b = min(dur, para["e"] + 0.35)
    seg = wav[:, int(a * SR): int(b * SR)]
    keep = [i for i, r in enumerate(rom) if r]
    if not keep:
        out.append([])
        continue
    with torch.inference_mode():
        em, _ = model(seg)
        em = torch.log_softmax(em, dim=-1)
    toks = [[D[c] for c in rom[i]] for i in keep]
    flat = [t for ws in toks for t in ws]
    if em.shape[1] < len(flat) + 2:
        print("para", pi, "too short for alignment", file=sys.stderr)
        out.append([])
        continue
    targets = torch.tensor([flat], dtype=torch.int32)
    ali, scores = torchaudio.functional.forced_align(em, targets, blank=0)
    spans = torchaudio.functional.merge_tokens(ali[0], scores[0].exp())
    ratio = seg.shape[1] / em.shape[1] / SR
    res = []
    k = 0
    for wi, ws in zip(keep, toks):
        sp = spans[k: k + len(ws)]
        k += len(ws)
        res.append({"w": words[wi], "s": round(a + sp[0].start * ratio, 3), "e": round(a + sp[-1].end * ratio, 3), "sc": round(float(np.mean([s.score for s in sp])), 3)})
    out.append(res)
    if pi % 20 == 0:
        print("aligned", pi, "/", len(align), flush=True)
json.dump(out, open(out_path, "w"), ensure_ascii=False)
print("done", len(out))
