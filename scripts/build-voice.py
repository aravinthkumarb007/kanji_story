#!/usr/bin/env python3
"""Kadhai -> voice MP3 (public/audio) + ovvoru sentence neram (src/data/cues.json).

Voice: Microsoft neural voices (manushan maadhiri pesum). Tamil = Pallavi, Japanese = Nanami.
Voice uruvaakka mattum internet venum. App odumbodhu venaam: MP3 file dhaan odum, browser voice illa.

Epdi velai seiyudhu:
 1. Ovvoru sentence-aiyum thani clip-a record pannum. Orae sentence thirumba vandhaa thirumba record pannaadhu
    (scripts/voice-clips-la irukkum).
 2. Clip-gala varisaiya vechu, naduvula PAUSE amaidhi serkkum. Adhanaala neram ellaam sariyaa theriyum.

    pip install edge-tts av numpy
    python scripts/build-voice.py
"""
# NOTE (v2): narration text is now proper Tamil and v2 audio uses a natural
# AI Tamil female voice (see scripts/build-voice-v2.py). Do NOT rerun this
# script for v2: it uses old edge-tts Pallavi/Nanami voices and would
# overwrite public/audio + src/data/cues.json with the old voice.
import asyncio
import glob
import hashlib
import json
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor

import av
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLIPS = os.path.join(ROOT, "scripts", "voice-clips")
RATE = 24000
VOICES = {"ta": ("ta-IN-PallaviNeural", "+8%"), "ja": ("ja-JP-NanamiNeural", "-12%")}

HOOK = "இந்தக் காஞ்சியை எப்படி ஞாபகம் வைத்துக்கொள்வது?"  # v2 proper Tamil text
BEFORE = "முன்பு நடந்தது."  # v2 proper Tamil text

# Rendu sentence naduvula evlo amaidhi (second). Flow vegam maatha inga maathunga.
PAUSE = {
    "start": 0.15,
    "hook": 1.4,  # kelvi -> parts
    "ja": 0.35,  # Tamil per -> Japanese word
    "again": 0.45,  # Japanese word -> thirumba adhe word
    "part": 0.75,  # oru part -> adutha part
    "story": 1.0,  # parts -> kadhai
    "before": 0.25,  # "munnaadi nadandhadhu" -> adhu enna
    "sentence": 0.3,  # orae line-kulla adutha sentence
    "line": 0.95,  # kadhai line -> adutha line
    "combine": 1.0,  # kadhai -> serkkurom
    "reveal": 0.25,  # "a plus b serndhaa" -> artham
    "example": 0.9,  # artham -> example word
    "quiz": 1.9,  # example word-a padikka neram
    "end": 0.3,
}


def path(*bits):
    return os.path.join(ROOT, *bits)


def sentences(line):
    """Oru line-la rendu sentence irundhaa pirippom: appo dhaan ovvonnu-kum sariyaana neram theriyum."""
    return re.findall(r"[^.!?]+[.!?]*", line.strip())


def read_json(file):
    with open(path(file), encoding="utf8") as f:
        return json.load(f)


def clip_file(lang, text):
    name = hashlib.sha1("|".join((*VOICES[lang], text)).encode()).hexdigest()[:16]
    return os.path.join(CLIPS, f"{lang}-{name}.mp3")


async def record(todo):
    """Illadha clips mattum record pannum."""
    import edge_tts

    gate, done = asyncio.Semaphore(12), 0

    async def one(lang, text):
        nonlocal done
        voice, rate = VOICES[lang]
        for attempt in range(6):
            try:
                async with gate:
                    sound = b"".join([x["data"] async for x in edge_tts.Communicate(text, voice, rate=rate).stream() if x["type"] == "audio"])
                if len(sound) < 1500:
                    raise ValueError("satham illa")
                with open(clip_file(lang, text), "wb") as f:
                    f.write(sound)
                done += 1
                if done % 200 == 0:
                    print(f"record {done}/{len(todo)}", flush=True)
                return None
            except Exception as error:  # internet thadumaarinaa konjam kazhichu thirumba
                last = error
                await asyncio.sleep(1.5 * 2**attempt)
        return lang, text, repr(last)

    failed = [f for f in await asyncio.gather(*(one(*t) for t in todo)) if f]
    if failed:
        raise SystemExit(f"{len(failed)} clips record aagala, thirumba odunga: {failed[:5]}")


def decode(file):
    resampler = av.AudioResampler(format="flt", layout="mono", rate=RATE)
    with av.open(file) as box:
        out = [r.to_ndarray().ravel() for f in box.decode(audio=0) for r in resampler.resample(f)]
    out += [r.to_ndarray().ravel() for r in resampler.resample(None)]
    return np.concatenate(out)


def load(lang, text):
    """Oru clip-oda satham. Munnaadi pinnaadi irukkura amaidhi eduthuduvom."""
    x = decode(clip_file(lang, text))
    hop = RATE // 100
    loud = np.sqrt((x[: len(x) // hop * hop].reshape(-1, hop) ** 2).mean(1))
    on = np.flatnonzero(loud > loud.max() * 0.012)
    a, b = max(0, on[0] - 2), min(len(loud), on[-1] + 5)
    x = x[a * hop : b * hop].copy()
    fade = RATE // 125
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    voiced = loud[loud > loud.max() * 0.15]
    x *= 0.09 / np.sqrt((voiced**2).mean())
    return np.clip(x, -0.98, 0.98)


def encode(x, file):
    with av.open(file, "w", format="mp3") as box:
        s = box.add_stream("libmp3lame", rate=RATE, layout="mono")
        s.bit_rate = 48000
        frame = av.AudioFrame.from_ndarray((x * 32767).astype(np.int16)[None], format="s16", layout="mono")
        frame.rate = RATE
        for part in av.AudioResampler(format=s.format, layout="mono", rate=RATE).resample(frame):
            box.mux(s.encode(part))
        box.mux(s.encode(None))


def japanese_words(parts_ja, lesson):
    """src/data/index.ts-la irukkura jaOf-um idhe rule."""
    for p in lesson["parts"]:
        found = parts_ja.get(p["text"], {})
        yield (found["self"] if len(lesson["parts"]) == 1 else found.get(p["meaningTanglish"]) or found["*"])["kana"]


def build(job):
    no, say, kana, before = job
    out, now = [], 0

    def quiet(name):
        nonlocal now
        out.append(np.zeros(int(PAUSE[name] * RATE), np.float32))
        now += len(out[-1])

    def speak(text, lang="ta"):
        nonlocal now
        x = load(lang, text)
        start = now
        out.append(x)
        now += len(x)
        return [round(start / RATE, 2), round(now / RATE, 2)]

    def speak_line(line):
        spans = []
        for i, text in enumerate(sentences(line)):
            if i:
                quiet("sentence")
            spans.append(speak(text.strip()))
        return spans

    cue = {}
    quiet("start")
    cue["hook"] = speak(HOOK)
    quiet("hook")
    cue["parts"], cue["ja"] = [], []
    for i, (tamil, word) in enumerate(zip(say["parts"], kana)):
        if i:
            quiet("part")
        cue["parts"].append(speak(tamil))
        quiet("ja")
        first = speak(word + "。", "ja")
        quiet("again")
        cue["ja"].append([first[0], speak(word + "。", "ja")[1]])
    quiet("story")
    if before:
        first = speak(BEFORE)
        quiet("before")
        cue["before"] = [first, *speak_line(before)]
        quiet("line")
    cue["story"] = []
    for i, line in enumerate(say["story"]):
        if i:
            quiet("line")
        cue["story"].append(speak_line(line))
    quiet("combine")
    left = speak(say["combine"][0])
    quiet("reveal")
    right = speak(say["combine"][1])
    cue["combine"], cue["reveal"] = [left[0], right[1]], right[0]
    quiet("example")
    cue["example"] = speak(say["example"])
    quiet("quiz")
    cue["quiz"] = [speak(say["quiz"])]
    quiet("end")
    encode(np.concatenate(out), path(f"public/audio/{no:03d}.mp3"))
    return no, {"dur": round(now / RATE, 2), **cue}


def main():
    lessons = sorted((l for f in glob.glob(path("src/data/lessons/*.json")) for l in read_json(f)), key=lambda l: l["no"])
    says = {n["no"]: n for n in read_json("scripts/narration-ta.json")}
    parts_ja = read_json("src/data/parts-ja.json")
    jobs = []
    for l in lessons:
        if l["no"] in says:
            last = says.get(l["no"] - 1)
            jobs.append((l["no"], says[l["no"]], list(japanese_words(parts_ja, l)), last and last["story"][-1]))
    want = {("ta", HOOK), ("ta", BEFORE)}
    for _, say, kana, _ in jobs:
        want |= {("ta", t) for t in (*say["parts"], *(s.strip() for x in say["story"] for s in sentences(x)), *say["combine"], say["example"], say["quiz"])}
        want |= {("ja", k + "。") for k in kana}
    os.makedirs(CLIPS, exist_ok=True)
    todo = sorted(w for w in want if not os.path.exists(clip_file(*w)))
    print(f"Clips: {len(want)}, pudhusa record panna: {len(todo)}", flush=True)
    if todo:
        asyncio.run(record(todo))
    with ProcessPoolExecutor(max(1, min(8, (os.cpu_count() or 2) - 1))) as pool:
        cues = dict(pool.map(build, jobs, chunksize=8))
    with open(path("src/data/cues.json"), "w", encoding="utf8", newline="\n") as f:
        f.write("{\n" + ",\n".join(f'"{no}":{json.dumps(c, separators=(",", ":"))}' for no, c in cues.items()) + "\n}\n")
    long = [c["dur"] for c in cues.values()]
    print(f"Voice ready: {len(cues)}/{len(lessons)}, neelam {min(long)}-{max(long)}s, sarasari {np.mean(long):.1f}s")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8")
    main()
