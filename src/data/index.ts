// Ella data-vum inga irundhu dhaan app-ku pogum.
import type { Chapter, Character, CheckItem, Cue, Glyph, Lesson, PartJa } from '../types'
import strokesJson from './strokes.json'
import cuesJson from './cues.json'
import partsJson from './parts-ja.json'
import storyJson from './story.json'
import manualChecks from './check-pannanum.json'
import autoChecks from './check-auto.json'

// lessons folder-la irukkura ella JSON file-um thaana serum.
const files = import.meta.glob<Lesson[]>('./lessons/*.json', { eager: true, import: 'default' })

/** Data-la irukkura part colours -> app-oda palette. Inga maathinaa ella idathulayum maarum. */
const palette: Record<string, string> = {
  '#E8274B': '#E0432F', // shu: sivappu mai
  '#1769E0': '#2A5BD0', // ai: neelam
  '#0B8A4B': '#14805A', // matsu: pachai
  '#C2410C': '#B4650E', // kaki: manjal-orange
}

export const lessons: Lesson[] = Object.values(files)
  .flat()
  .map((l) => ({ ...l, parts: l.parts.map((p) => ({ ...p, colour: palette[p.colour] ?? p.colour })) }))
  .sort((a, b) => a.no - b.no)
  // Thodar kadhai: ovvoru episode-um munnaadi episode mudinja idathula irundhu aarambikkum
  .map((l, i, all) => (i ? { ...l, before: { line: all[i - 1].storyTanglish.at(-1)!, act: all[i - 1].acts?.at(-1) } } : l))

export const chapters: Chapter[] = storyJson.chapters
export const cast: Character[] = storyJson.cast
/** Indha episode endha paguthi-la irukku (0-la irundhu). */
export const chapterAt = (no: number) => chapters.findLastIndex((c) => c.from <= no)

const glyphs = strokesJson as unknown as Record<string, Glyph>

/** SVG illana undefined. Appo app periya text kaatum. */
export const glyphOf = (kanji: string): Glyph | undefined => glyphs[kanji]

const partsJa = partsJson as unknown as Record<string, Record<string, PartJa>>

/** Part-oda artham Japanese-la. self = pirikka mudiyaadha kanji, * = andha part-ku eppavum orae artham. */
export const jaOf = (l: Lesson): (PartJa | undefined)[] =>
  l.parts.map((p) => {
    const found = partsJa[p.text]
    return l.parts.length === 1 ? found?.self : found?.[p.meaningTanglish] ?? found?.['*']
  })

/** Voice-la ovvoru sentence-um eppo varudhu. Illana undefined, appo app guess pannum. */
export const cueOf = (no: number): Cue | undefined => (cuesJson as unknown as Record<string, Cue>)[no]

/** "check pannanum" list: naama ezhudhinadhu + script kandupidichadhu. */
export const checkList = [...manualChecks, ...autoChecks] as CheckItem[]

export const checkKanji = new Set(checkList.map((c) => c.kanji))

/** PDF-la 1-120 = N5, 121-320 = N4. */
export const levelOf = (no: number) => (no <= 120 ? 'N5' : 'N4')
