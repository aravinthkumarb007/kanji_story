// Data correct-a nu paakkura tests. Pudhu kanji serthaa "npm test" odunga.
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { actions, parseAct } from '../src/anim/actions'
import { propSvg } from '../src/anim/props'
import { partFinder, timing } from '../src/anim/timing'
import { cast, chapterAt, chapters, checkKanji, cueOf, glyphOf, jaOf, lessons } from '../src/data'
import { makeQuiz } from '../src/lib/quiz'
import { plainForms, romaji } from '../src/lib/romaji'

interface PdfRow { no: number; kanji: string; kun: string[]; on: string[]; words: [string, string][] }
const pdf: PdfRow[] = JSON.parse(readFileSync('tests/fixtures/pdf-extract.json', 'utf8'))

describe('PDF', () => {
  it('ella 320 kanji-um irukku, orae order-la', () => {
    expect(pdf).toHaveLength(320)
    expect(lessons.filter((l) => l.no <= 320).map((l) => l.kanji)).toEqual(pdf.map((p) => p.kanji))
  })
  it('reading, example word ellaam PDF-la irundhu vandhadhu', () => {
    const words = pdf.flatMap((p) => p.words.map((w) => w.join('=')))
    for (const p of pdf) {
      const l = lessons.find((x) => x.kanji === p.kanji)!
      for (const r of l.reading.split(/[、/]/).map((s) => s.trim())) expect([...p.kun, ...p.on], l.kanji).toContain(r)
      expect([...words, '研究します=けんきゅうします'], l.kanji).toContain(`${l.exampleWord}=${l.exampleReading}`)
    }
  })
})

describe('Lessons', () => {
  it.each(lessons)('$no $kanji', (l) => {
    const time = timing(l, cueOf(l.no))
    expect(time.total).toBeGreaterThanOrEqual(18)
    expect(time.total).toBeLessThanOrEqual(60)
    // Ovvoru part-kum Japanese word + padikka mudiyura romaji
    for (const ja of jaOf(l)) expect(romaji(ja?.kana ?? '?'), l.kanji).toMatch(/^[a-z]+$/)
    expect(l.exampleWord).toContain(l.kanji)
    expect(romaji(l.exampleReading)).toMatch(/^[a-z]+$/)
    expect(l.parts.length).toBeLessThanOrEqual(4)

    // Acts
    if (l.acts) expect(l.acts).toHaveLength(l.storyTanglish.length)
    for (const { prop, action } of (l.acts ?? []).flatMap(parseAct)) {
      expect(actions, `${prop}:${action}`).toHaveProperty(action)
      const isPart = /^p\d$/.test(prop) && +prop[1] <= l.parts.length
      expect(prop === 'k' || isPart || !!propSvg(prop), prop).toBe(true)
    }
    if (l.picture) expect(propSvg(l.picture)).toBeTruthy()

    // Strokes: ovvoru part-kum kodu irukkanum, orae kodu rendu part-la varakoodaadhu
    const glyph = glyphOf(l.kanji)
    if (glyph) {
      expect(glyph.parts).toHaveLength(l.parts.length)
      const all = [...glyph.parts.flat(), ...glyph.rest]
      expect(all.toSorted((a, b) => a - b)).toEqual(glyph.strokes.map((_, i) => i))
      const empty = glyph.parts.some((p) => !p.length) || glyph.rest.length > 0
      if (empty) expect(checkKanji.has(l.kanji)).toBe(true)
    } else expect(checkKanji.has(l.kanji)).toBe(true)
  })
})

// Voice-um animation-um orae neram-la irukka: ella neram-um MP3-la irundhu dhaan varanum
describe('Voice sync', () => {
  it.each(lessons.filter((l) => l.no <= 320))('$no $kanji', (l) => {
    const cue = cueOf(l.no)!
    expect(existsSync(`public/audio/${String(l.no).padStart(3, '0')}.mp3`)).toBe(true)
    expect(cue.parts).toHaveLength(l.parts.length)
    expect(cue.story).toHaveLength(l.storyTanglish.length)

    // Sentences onnu pinnaadi onnu, onnu mela onnu varakoodaadhu
    const spans = [cue.hook, ...cue.parts, ...(cue.before ?? []), ...cue.story.flat(), cue.combine, cue.example, ...cue.quiz]
    spans.forEach(([start, end], i) => {
      expect(end).toBeGreaterThan(start)
      expect(start).toBeGreaterThanOrEqual(i ? spans[i - 1][1] : 0)
    })
    expect(spans.at(-1)![1]).toBeLessThanOrEqual(cue.dur)

    const t = timing(l, cue)
    // Japanese word: andha part per-ku appuram, kadhai-kku munnaadi. Tamil pesumbodhu mela varakoodaadhu
    expect(cue.ja).toHaveLength(l.parts.length)
    cue.ja.forEach(([start, end], i) => {
      expect(start).toBeGreaterThanOrEqual(cue.parts[i][1])
      expect(end).toBeLessThanOrEqual((cue.before ?? cue.story[0])[0][0])
      for (const [a, b] of spans) expect(end <= a || start >= b, `${start}-${end} / ${a}-${b}`).toBe(true)
    })
    // Voice full-a mudiyura varaikkum paadam mudiyakoodaadhu
    expect(t.total).toBeGreaterThan(cue.dur)
    // Ovvoru line-um adhoda scene-kulla dhaan sollanum
    t.lines.forEach((line, i) => {
      expect(line.words.map((w) => w.text).join(' ')).toBe(l.storyTanglish[i])
      expect(line.words[0].at).toBeCloseTo(cue.story[i][0][0], 5)
      expect(line.words[0].at).toBeGreaterThanOrEqual(line.start)
      expect(line.words.at(-1)!.end).toBeLessThanOrEqual(line.end + 1e-6)
    })
    expect(t.starts).toEqual([...t.starts].sort((a, b) => a - b))
  })
  it('voice illadha pudhu kanji-kum odum', () => {
    const t = timing({ ...lessons[63], no: 999 })
    expect(t.hasVoice).toBe(false)
    expect(t.total).toBeGreaterThan(14)
  })
})

// Thodar kadhai: munnaadi nadandhadhu eppavum nyabagam irukkanum
describe('Thodar kadhai', () => {
  it('ovvoru episode-um munnaadi episode mudinja idathula aarambikkum, voice-layum', () => {
    lessons.forEach((l, i) => {
      const t = timing(l, cueOf(l.no))
      if (!i) return expect(t.before).toBeUndefined()
      expect(t.before!.words.map((w) => w.text).join(' ')).toBe(lessons[i - 1].storyTanglish.at(-1))
      expect(t.before!.end).toBeLessThanOrEqual(t.lines[0].voice)
      expect(l.before!.act).toBe(lessons[i - 1].acts!.at(-1))
    })
  })
  it('oru character kadhai-kulla varaadhadhukku munnaadi per varakoodaadhu, padam eppavum orae uruvam', () => {
    for (const c of cast) {
      const first = lessons.find((l) => l.storyTanglish.join(' ').match(new RegExp(`\\b${c.name}\\b`, 'i')))!
      expect(c.from, c.name).toBeLessThanOrEqual(first.no)
      expect(propSvg(c.prop), c.name).toBeTruthy()
    }
  })
  it('paguthi ellaam varisaiya, ella episode-aiyum serthu', () => {
    expect(chapters[0].from).toBe(1)
    chapters.forEach((c, i) => expect(chapterAt(c.from)).toBe(i))
  })
  it('kadhai-la ovvoru part-oda artham-um varum', () => {
    for (const l of lessons.filter((x) => x.parts.length > 1)) {
      const said = l.storyTanglish.join(' ')
      // Orae oru part-a vechu paathaa andha part-oda word kadhai-la irukka?
      for (const p of l.parts) {
        const find = partFinder({ ...l, parts: [p, { ...p, meaningTanglish: '' }] })
        expect(said.split(/\s+/).some((w) => find(w) === 0), `${l.kanji} ${p.meaningTanglish}`).toBe(true)
      }
    }
  })
})

describe('Quiz', () => {
  it('ovvoru kelvi-layum 4 vera vera options, onnu mattum correct', () => {
    for (const l of lessons)
      for (let run = 0; run < 5; run++)
        for (const q of makeQuiz(l, lessons)) {
          expect(q.options, `${l.kanji} ${q.ask}`).toHaveLength(4)
          expect(new Set(q.options.map((o) => o.text)).size, l.kanji).toBe(4)
          expect(q.options.filter((o) => o.right)).toHaveLength(1)
          expect(q.options.every((o) => o.reason)).toBe(true)
        }
  })
})

describe('Romaji', () => {
  it.each([
    ['はなします', 'hanashimasu'], ['がっこう', 'gakkou'], ['にちようび', 'nichiyoubi'], ['しゃしん', 'shashin'],
    ['りょこう', 'ryokou'], ['じゅうにん', 'juunin'], ['ビール', 'biiru'], ['マッチ', 'matchi'], ['はな（します）', 'hanashimasu'],
  ])('%s = %s', (kana, latin) => expect(romaji(kana)).toBe(latin))
  it('search-ku plain form', () => expect(plainForms('はな（します）')).toContain('はなす'))
})
