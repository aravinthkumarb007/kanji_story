#!/usr/bin/env python3
"""Kanji Kadhai voice v2 — natural AI Tamil voice, proper pronunciation.

What changed in v2 (branch v2, from kanji-kadhai-story):
- Narration text (scripts/narration-ta.json) rewritten in proper, natural
  spoken Tamil: correct spelling, standard verb endings, no colloquial
  spellings (வெச்சுக்குறது, சொல்றது, பேசுறது) and no English words in Tamil
  script (பிளஸ், ஃபோன், பாஸ், கரண்ட்). Examples:
    சொல்றது பிளஸ் நாக்கு சேர்ந்தா, பேசுறது!
      -> சொல்வதும் நாக்கும் சேர்ந்தால், பேசுவது!
    இந்த கான்ஜி எப்படி ஞாபகம் வெச்சுக்குறது?
      -> இந்தக் காஞ்சியை எப்படி ஞாபகம் வைத்துக்கொள்வது?
  Story, names, meaning, sentence count and scene grouping are unchanged,
  so animation sync structure stays valid.
- Voice: natural AI Tamil female voice (MAI_01, warm) for Tamil and the
  matching Japanese female voice for kana words, generated sentence by
  sentence and assembled with the same pause pattern as build-voice.py.
  No browser voice; the app plays MP3 files only.
- src/data/cues.json regenerated from the measured durations of the new
  clips in the same run as the audio. Never reuse old cues with new audio.

IMPORTANT: do NOT rerun scripts/build-voice.py for v2 audio. It uses the
old edge-tts Pallavi/Nanami voices and would overwrite public/audio and
src/data/cues.json with the old voice. Its HOOK/BEFORE constants were
updated to the v2 text only so the text in the repo stays consistent.

Audio delivery: public/audio/001.mp3 .. 320.mp3 are binary and were
delivered as a zip to be unzipped at the repo root and pushed from a PC:
    git checkout v2
    git pull
    # unzip kanji-kadhai-v2-audio.zip at repo root (creates public/audio/)
    git add public/audio
    git commit -m "v2: natural Tamil AI voice, proper pronunciation"
    git push
"""

HOOK = "இந்தக் காஞ்சியை எப்படி ஞாபகம் வைத்துக்கொள்வது?"
BEFORE = "முன்பு நடந்தது."

# Same pause pattern as build-voice.py (seconds of silence between clips).
PAUSE = {
    "start": 0.15,
    "hook": 1.4,
    "ja": 0.35,
    "again": 0.45,
    "part": 0.75,
    "story": 1.0,
    "before": 0.25,
    "sentence": 0.3,
    "line": 0.95,
    "combine": 1.0,
    "reveal": 0.25,
    "example": 0.9,
    "quiz": 1.9,
    "end": 0.3,
}

if __name__ == "__main__":
    print(__doc__)
