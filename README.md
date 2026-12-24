# Kanji Kadhai

320 kanji-a chinna cartoon kadhai moolam kathukkura web app. Ellaam Tanglish-la.

## Run pannuradhu

Node 22 venum.

```bash
npm install
```

```bash
npm run dev
```

Terminal-la varra link-a browser-la open pannunga (vazhakkama http://localhost:5173).

Matha commands:

- `npm test`: data correct-a nu check pannum
- `npm run build`: `dist/` folder-la final app varum. Endha static hosting-layum podalaam
- `npm run preview`: build pannadha paakka

## Edhu enga irukku

| Idam | Enna |
| --- | --- |
| `src/data/lessons/*.json` | Ella kanji data: parts, kadhai, example, quiz |
| `src/data/check-pannanum.json` | Naama ezhudhina "check pannanum" list |
| `src/data/check-auto.json` | Script kandupidicha doubts. Kaiyaala maathaadhinga |
| `src/data/strokes.json` | Script uruvaakkina SVG kodu. Kaiyaala maathaadhinga |
| `src/data/parts-ja.json` | Ovvoru part-kum Japanese word. `story: true` = kadhai-kku vecha per, unmaiyaana artham illa |
| `src/data/cues.json` | Voice-la ovvoru sentence-um eppo varudhu. Script uruvaakkum, kaiyaala maathaadhinga |
| `src/data/story.json` | Paguthi thalaippu, churukkam, characters |
| `src/anim/timing.ts` | Voice neram -> scene neram |
| `scripts/build-voice.py` | Tamil + Japanese voice record panni, amaidhi serthu MP3 aakkum. Flow vegam maatha `PAUSE` maathunga |
| `src/lib/playback.ts` | Voice + animation orae clock-la odura idam |
| `src/anim/timeline.ts` | Orae animation template. Ella kanji-kum idhu dhaan |
| `src/anim/actions.ts` | Padangal pannura actions: `run`, `jump`, `fall`... |
| `src/anim/props.ts` | Cartoon padangal: `kutti`, `tree`, `cake`... |
| `src/anim/Scenery.tsx` | Kadhai card pinnaadi irukkura malai, vaanam |
| `src/styles/app.css` | Colours, font, ella screen design |
| `src/lib/quiz.ts` | Quiz kelvigal uruvaakkura idam |
| `kanjivg/` | KanjiVG SVG files |

## Pudhu kanji serkkuradhu

Code edhuvum maatha theva illa. `src/data/lessons/` ulla oru JSON file-la idha serunga:

```json
{
  "no": 321,
  "kanji": "鳴",
  "reading": "な（きます） / メイ",
  "meaningTanglish": "kathuradhu",
  "parts": [
    { "text": "口", "meaningTanglish": "vaai", "colour": "#E8274B" },
    { "text": "鳥", "meaningTanglish": "paravai", "colour": "#1769E0" }
  ],
  "storyTanglish": ["Oru paravai vandhuchu.", "Vaai-a perusa thorandhuchu.", "Vaai + paravai = kathuradhu!"],
  "acts": ["bird:fly", "mouth:grow+bird", "bird:shake+music"],
  "exampleWord": "鳴きます",
  "exampleReading": "なきます",
  "exampleMeaningTanglish": "kathuradhu",
  "quizQuestion": "vaai + paravai serndha, indha kanji-ku enna artham?",
  "quizAnswer": "kathuradhu"
}
```

- `npm run dev` thirumba odunga. KanjiVG file illana script-ae download pannum.
- `storyTanglish`: oru line = oru scene. 3 line best.
- `acts`: `padam:action`. Rendu padam venumna `+`. `k` = muzhu kanji, `p1` = mudhal part, `=100` = ezhuthu. Idhu optional.
- `picture`: optional. Pirikka mudiyaadha kanji-ku kaatura padam.
- Part KanjiVG-la illana `"strokes": [1, 2, 3]` nu kodu number kudunga. Adhu thaana "check pannanum" list-ku pogum.
- SVG-ae illana app periya text kaatum. Adhuvum list-ku pogum.
- Kadaisiya `npm test` odunga.

## Credits

- Kanji kodu data: [KanjiVG](https://kanjivg.tagaini.net), Ulrich Apel, CC BY-SA 3.0 (`kanjivg/COPYING`). `strokes.json`-um adhe licence.
- Fonts: Anek Latin, Klee One (SIL Open Font License).
- Kanji list, reading, example words: "Basic Kanji 320", Meguro Language Center PDF. PDF-oda sentences, padangal edhuvum app-la illa.
- Cartoon padangal, kadhai ellaam indha app-kaaga pudhusa senjadhu.

## Kadhai

320 kanji-um **orae thodar kadhai**. Kutti, Thatha-va theda Japan-ku poraan. Ovvoru episode-um munnaadi episode mudinja idathula irundhu aarambikkum.

- `src/data/lessons/*.json`: ovvoru episode-oda 3 line + padam.
- `src/data/story.json`: 22 paguthi (thalaippu + churukkam), characters list. `from` = endha episode-la irundhu.
- "Munnaadi nadandhadhu" card thaana varum: munnaadi episode-oda kadaisi line + adhoda padam. Thaniya ezhudha venaam.
- Orae character-ku eppavum orae padam use pannunga: Meena = `ponnu`, `mhappy`, `mshock`. Bablu = `thief`. Thatha = `thatha`, `tsick`. Paatti = `paatti`. Matthadhu `story.json`-la irukku.
- Oru line maathinaa, adutha episode adhukku porundhudha nu paarunga. `scripts/narration-ta.json`-la irukkura Tamil line-aiyum maathi, voice thirumba uruvaakkunga.

## Voice

Player-la mic button dhaan voice on/off. Default on. App **browser voice use pannaadhu**: `public/audio/`-la irukkura MP3 dhaan odum.

Tamil = Microsoft neural voice "Pallavi", Japanese = "Nanami". Edge browser-oda read-aloud service (`edge-tts`) moolam record pannadhu. Adhu official API illa: app-a kaasu-kku vikkuradha irundhaa, Azure Speech account-la idhe voices-a record panni licence sari paathukonga.

**Voice dhaan clock.** Animation thaniya odaadhu, voice endha second-la irukko adhe second-la irukkum (`src/lib/playback.ts`). Ovvoru sentence-um eppo varudhu nu `src/data/cues.json` sollum.

`scripts/narration-ta.json`, `src/data/parts-ja.json`, `PAUSE` edhu maathinaalum idha odunga (Python, internet venum). Maarina sentence mattum dhaan thirumba record aagum:

```bash
pip install edge-tts av numpy
```

```bash
python scripts/build-voice.py
```

- `scripts/voice-clips/`: ovvoru sentence-oda record. Azhichaa thirumba record aagum, neram edukkum.
- `scripts/voice-ta/`, `scripts/pazhasu/`: pazhaya Tamil voice, pazhaya kadhai, pazhaya scripts. App use pannaadhu, backup-kaaga.

MP3 illadha pudhu kanji-ku voice illaama, guess panna neram-la animation odum.
