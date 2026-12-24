#!/usr/bin/env python3
"""Ella kanji-kum AI voice MP3 generate pannum. Browser voice illa."""
import concurrent.futures
import glob
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "scripts", "voice-ta")  # idhu mudinja appuram: build-cues.py, build-voice.py
VOICE = "avocado_v2:MAI_01_ta_in_d30f05a4"
os.makedirs(OUT, exist_ok=True)

lessons = []
for f in sorted(glob.glob(os.path.join(ROOT, "src/data/lessons/*.json"))):
    lessons += json.load(open(f))
lessons.sort(key=lambda x: x["no"])

def clean(s):
    s = re.sub(r"[぀-ヿ一-鿿]+", " ", s)
    s = re.sub(r"\s+", " ", s).replace(" !", "!").replace(" ?", "?").strip()
    return s

def narration(l):
    parts = ". ".join(clean(p["meaningTanglish"]) for p in l["parts"])
    story = " ".join(clean(s) for s in l["storyTanglish"])
    joined = " plus ".join(clean(p["meaningTanglish"]) for p in l["parts"])
    return (
        f"Indha kanji epdi nyabagam vechukuradhu? {parts}. {story} "
        f"{joined} serndha, {clean(l['meaningTanglish'])}! "
        f"{clean(l['exampleMeaningTanglish'])}. {clean(l['quizQuestion'])}"
    )

def one(l):
    out = os.path.join(OUT, f"{l['no']:03d}.mp3")
    if os.path.exists(out) and os.path.getsize(out) > 10000:
        return (l["no"], "skip")
    r = subprocess.run(
        ["/opt/hatch/bin/tts", "speak", "--voice", VOICE, "--language", "ta",
         "--output", out, "--text-stdin"],
        input=narration(l), capture_output=True, text=True, timeout=180,
    )
    ok = r.returncode == 0 and os.path.exists(out) and os.path.getsize(out) > 10000
    return (l["no"], "ok" if ok else f"FAIL {r.stderr[-200:]}")

done = fail = 0
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
    for no, status in ex.map(one, lessons):
        if status == "ok" or status == "skip":
            done += 1
        else:
            fail += 1
            print(no, status, flush=True)
        if done % 40 == 0:
            print(f"progress {done}/{len(lessons)} fail={fail}", flush=True)
print(f"DONE ok={done} fail={fail} total={len(lessons)}")
