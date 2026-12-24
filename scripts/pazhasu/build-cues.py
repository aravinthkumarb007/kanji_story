#!/usr/bin/env python3
"""Voice MP3-la ovvoru sentence-um eppo aarambichu eppo mudiyudhu nu kandupidikkum.

Input: scripts/voice-ta (Tamil voice mattum). Output: scripts/cues-ta.json
Adhukku appuram build-voice.py Japanese word + amaidhi serthu app-oda MP3-a uruvaakkum.

Epdi velai seiyudhu:
 1. MP3-a decode panni, amaidhi-yaana (silence) idangala edukkum.
 2. narration-ta.json-la irukkura sentence-a, andha silence-oda match pannum
    (evlo neelam-aana sentence, evlo neram aagum nu paathu).
 3. Ovvoru sentence-um endha scene-ku serum nu ezhudhum.

Voice MP3 maathinaa idha thirumba odunga:
    pip install av numpy
    python scripts/build-cues.py
    python scripts/build-voice.py
"""
import glob
import json
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor

import av
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RATE = 16000
HOP = 160  # 10 ms


def read_json(*path):
    with open(os.path.join(ROOT, *path), encoding="utf8") as f:
        return json.load(f)


def loudness(file):
    """Ovvoru 10 ms-kum satham evlo (dB)."""
    resampler = av.AudioResampler(format="flt", layout="mono", rate=RATE)
    out = []
    with av.open(file) as box:
        for frame in box.decode(audio=0):
            out += [r.to_ndarray().ravel() for r in resampler.resample(frame)]
    x = np.concatenate(out)
    n = len(x) // HOP
    return 20 * np.log10(np.sqrt((x[: n * HOP].reshape(n, HOP) ** 2).mean(1)) + 1e-6)


def silences(db):
    """(aarambam, mudivu, [(aarambam, mudivu, amaidhi)]). Amaidhi = evlo nalla pause (second-la).

    Voice nikkaama pesina idathulayum sentence maaralaam. Adhanaala satham konjam
    kuraiyura chinna idangalum list-la varum, aana adhukku amaidhi romba kammi.
    """
    top = np.percentile(db, 90)
    n = len(db)

    def runs(mask, least):
        edge = np.flatnonzero(np.diff(np.r_[0, mask.astype(int), 0]))
        return [(s, e) for s, e in zip(edge[::2], edge[1::2]) if e - s >= least]

    loud = np.flatnonzero(db > top - 28)
    head, tail = loud[0], loud[-1] + 1
    real = [(s, e) for s, e in runs(db < top - 30, 5) if s > head and e < tail]
    smooth = np.convolve(db, np.ones(3) / 3, "same")
    dip = [i for i in range(head + 8, tail - 8) if smooth[i] == smooth[i - 8 : i + 9].min() and smooth[i] < min(smooth[i - 8 : i].max(), smooth[i + 1 : i + 9].max()) - 7]
    soft = [(i, i + 1) for i in dip if not any(x - 6 < i < y + 6 for x, y in real)]
    gaps = [(s / 100, e / 100, (e - s) / 100) for s, e in real]
    gaps += [((s + e) / 200, (s + e) / 200, 0.0) for s, e in soft]
    return head / 100, tail / 100, sorted(gaps)


has_word = re.compile(r"[\w\u0B80-\u0BFF]")
no_japanese = lambda s: re.sub(r"[぀-ヿ一-鿿]+", " ", s)
sentences = lambda s: [x.strip() for x in re.split(r"[.?!]+", s) if has_word.search(x)]


def weight(s):
    """Sentence-a solla evlo neram aagum (thoraayama). Tamil ezhuthu = 1, pulli vecha ezhuthu = 0.5."""
    letters = len(re.findall(r"[\u0B85-\u0BB9]", s))
    return letters - 0.5 * s.count("\u0BCD") + 1.2 * s.count(",")


def align(job):
    """Sentence-gala silence-oda match pannum best vazhi (dynamic programming)."""
    db, want = job
    head, tail, gaps = silences(db)
    starts = np.array([head] + [g[1] for g in gaps])
    ends = np.array([g[0] for g in gaps] + [tail])
    # Nalla pause-la mudinjaa nalladhu. Pause-ae illana periya kurai.
    prize = np.array([9 * min(0.45, g[2]) - (3.5 if g[2] < 0.05 else 0) for g in gaps] + [0.0])
    want = np.array(want)

    def solve(want):
        n, m = len(want), len(ends)
        best = np.full((n + 1, m + 1), np.inf)
        back = np.zeros((n + 1, m + 1), int)
        best[0, 0] = 0
        for i in range(1, n + 1):
            sd = 0.16 + 0.13 * want[i - 1]
            for j in range(i, m + 1):
                k = np.arange(i - 1, j)
                long = ends[j - 1] - starts[k]
                miss = np.where(long > 0.12, (long - want[i - 1]) / sd, 99)
                cost = best[i - 1, k] + miss * miss
                at = int(np.argmin(cost))
                best[i, j], back[i, j] = cost[at] - prize[j - 1], k[at]
        out, j = [], m
        for i in range(n, 0, -1):
            k = back[i, j]
            out.append((float(starts[k]), float(ends[j - 1])))
            j = k
        return out[::-1]

    # Sila MP3 vegama, sila MP3 medhuva pesum. Adhukku yetha maadhiri innoru thadava.
    spans = solve(want)
    spans = solve(want * sum(e - s for s, e in spans) / want.sum())
    return spans, [g[:2] for g in gaps if g[2] >= 0.05]


def main():
    lessons = sorted((l for f in glob.glob(os.path.join(ROOT, "src/data/lessons/*.json")) for l in read_json(f)), key=lambda l: l["no"])
    spoken = {n["no"]: sentences(n["tamil"]) for n in read_json("scripts/narration-ta.json")}
    todo = [l for l in lessons if l["no"] in spoken and os.path.exists(os.path.join(ROOT, f"scripts/voice-ta/{l['no']:03d}.mp3"))]
    files = [os.path.join(ROOT, f"scripts/voice-ta/{l['no']:03d}.mp3") for l in todo]
    with ProcessPoolExecutor(max(1, min(8, (os.cpu_count() or 2) - 1))) as pool:
        sound = dict(zip([l["no"] for l in todo], pool.map(loudness, files, chunksize=8)))

        # Pesura vegatha voice-la irundhe kathukkum: match pannu -> vegam kanakku podu -> thirumba match pannu.
        # Adikkadi varra sentence-ku (kelvi) nijama evlo neram aagudhu nu nerave edukkum.
        a, b, usual = 0.25, 0.126, {}
        expect = lambda t: usual.get(t, a + b * weight(t))
        for _ in range(4):
            jobs = [(db, [expect(t) for t in spoken[no]]) for no, db in sound.items()]
            found = dict(zip(sound, pool.map(align, jobs, chunksize=8)))
            seen = {}
            for no, (spans, _) in found.items():
                for t, (s, e) in zip(spoken[no], spans):
                    seen.setdefault(t, []).append(e - s)
            pairs = np.array([(weight(t), np.median(d)) for t, d in seen.items()])
            b, a = np.polyfit(pairs[:, 0], pairs[:, 1], 1)
            usual = {t: float(np.median(d)) for t, d in seen.items() if len(d) >= 8}
    off = np.median([abs(e - s - expect(t)) for no, (spans, _) in found.items() for t, (s, e) in zip(spoken[no], spans)])

    cues, doubt = {}, []
    for l in todo:
        no = l["no"]
        count = [1, len(l["parts"]), *[len(sentences(no_japanese(s))) for s in l["storyTanglish"]], 1, 1, len(sentences(no_japanese(l["quizQuestion"])))]
        if sum(count) != len(spoken[no]):
            doubt.append((no, "sentence count"))
            continue
        spans, gaps = found[no]
        bits, at = [], 0
        for c in count:
            bits.append([[round(s, 2), round(e, 2)] for s, e in spans[at : at + c]])
            at += c
        lines = len(l["storyTanglish"])
        combine = bits[2 + lines][0]
        # "kannu plus chinnadhu serndhaa, | maavattam!" -> comma idathula artham velila varum
        text = spoken[no][1 + len(l["parts"]) + sum(count[2 : 2 + lines])]
        left = text.split("சேர்ந்தா")[0] + "சேர்ந்தா"
        guess = combine[0] + (combine[1] - combine[0]) * weight(left) / weight(text)
        inside = [g for g in gaps if combine[0] + 0.3 < g[0] and g[1] < combine[1] - 0.15]
        reveal = min(inside, key=lambda g: abs((g[0] + g[1]) / 2 - guess) - 0.8 * (g[1] - g[0]))[1] if inside else guess
        for t, (s, e) in zip(spoken[no], spans):
            if abs(e - s - expect(t)) > 0.35 + 0.35 * expect(t):
                doubt.append((no, f"{t[:30]} {e - s:.2f}s, edhirpaathadhu {expect(t):.2f}s"))
        cues[no] = {
            "dur": round(len(sound[no]) / 100, 2),
            "hook": bits[0][0],
            "parts": bits[1],
            "story": bits[2 : 2 + lines],
            "combine": combine,
            "reveal": round(reveal, 2),
            "example": bits[3 + lines][0],
            "quiz": bits[4 + lines],
        }
        if any(d[0] == no for d in doubt):
            cues[no]["unsure"] = True

    with open(os.path.join(ROOT, "scripts/cues-ta.json"), "w", encoding="utf8", newline="\n") as f:
        f.write("{\n" + ",\n".join(f'"{no}":{json.dumps(c, separators=(",", ":"))}' for no, c in cues.items()) + "\n}\n")
    print(f"Cues ready: {len(cues)}/{len(lessons)}. Vegam: {a:.2f}s + {b:.3f}s/ezhuthu, sarasari vithyaasam {off:.2f}s. Doubt: {len(doubt)}")
    for d in doubt[:40]:
        print("  ", *d)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8")
    main()
