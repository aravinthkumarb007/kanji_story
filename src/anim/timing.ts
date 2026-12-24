// Voice dhaan clock. Ovvoru scene-um, ovvoru word-um eppo varanum nu inga mudivaagudhu.
//
// MP3-la endha second-o adhe dhaan screen-layum. Voice-a naama nippaattave maattom: nippaattinaa word cut aagum.
// Medhuva nadakka theva-yaana amaidhi ellaam MP3-kullaye irukku (scripts/build-voice.py PAUSE).
import type { Cue, Lesson } from '../types'

export const sceneNames = ['Kelvi', 'Parts', 'Kadhai', 'Serkkurom', 'Artham', 'Nyabagam'] as const

export interface Word { text: string; at: number; end: number; part?: number }
/** voice = pesa aarambikkura neram. */
export interface Line { start: number; end: number; voice: number; words: Word[] }
export interface Timing {
  cue: Cue
  /** Cue illana (pudhu kanji, voice innum illa) false. Appo wall clock-la odum. */
  hasVoice: boolean
  starts: number[]
  scenes: number[]
  total: number
  /** Munnaadi episode-la nadandhadhu. Kadhai scene-oda mudhal card. */
  before?: Line
  /** Ovvoru kadhai line-um: epo aarambam, epo adutha line. */
  lines: Line[]
  hook: Word[]
  /** solluradhu + naakku = pesuradhu! */
  combine: Word[]
  example: Word[]
  quiz: Word[]
}

const cleanJapanese = (s: string) => s.replace(/[぀-ヿ一-鿿]+/g, ' ')
const sentences = (s: string) => cleanJapanese(s).split(/[.?!]+/).filter((x) => /\w/.test(x))
const TAIL = 0.8 // voice mudinja appuram

/** Voice illadha kanji-ku: text neelam vechu oru nalla guess. */
function guessCue(l: Lesson): Cue {
  let now = 0.2
  const say = (s: string, rest = 0.9): [number, number] => {
    const start = now
    now += 0.3 + s.length * 0.062
    const span: [number, number] = [start, now]
    now += rest
    return span
  }
  const hook = say('Indha kanji epdi nyabagam vechukuradhu')
  const parts: [number, number][] = []
  const ja: [number, number][] = []
  for (const p of l.parts) {
    parts.push(say(p.meaningTanglish, 0.3))
    ja.push(say('nihongo'))
  }
  const talk = (line: string) => (sentences(line).length ? sentences(line) : [line]).map((s) => say(s))
  const before = l.before && [say('Munnaadi nadandhadhu', 0.3), ...talk(l.before.line)]
  const story = l.storyTanglish.map(talk)
  const left = say(l.parts.map((p) => p.meaningTanglish).join(' plus '))
  const right = say(l.meaningTanglish)
  const example = say(l.exampleMeaningTanglish)
  const quiz = sentences(l.quizQuestion).map(say)
  return { dur: now, hook, parts, ja, before, story, combine: [left[0], right[1]], reveal: right[0], example, quiz }
}

/** Oru line-oda words-a, andha line-oda voice sentences mela virikkum. */
function spread(line: string, spans: [number, number][], partOf: (w: string) => number | undefined): Word[] {
  const tokens = line.split(/\s+/).filter(Boolean)
  // Sentence mudivula (. ? !) pirippom. Japanese mattum irukkura thundu voice-la varaadhu, adhu munnaadi sentence-oda serum.
  const groups: string[][] = [[]]
  tokens.forEach((t, i) => {
    groups.at(-1)!.push(t)
    if (/[.?!]$/.test(t) && i < tokens.length - 1 && groups.at(-1)!.some((w) => /\w/.test(cleanJapanese(w)))) groups.push([])
  })
  const whole: [number, number][] = [[spans[0][0], spans.at(-1)![1]]]
  const [sets, times] = groups.length === spans.length ? [groups, spans] : [[tokens], whole]
  return sets.flatMap((set, i) => {
    const size = set.map((w) => cleanJapanese(w).replace(/\W/g, '').length + 1)
    const all = size.reduce((a, b) => a + b, 0)
    let done = 0
    return set.map((text, j) => {
      const point = (n: number) => times[i][0] + ((times[i][1] - times[i][0]) * n) / all
      const word = { text, at: point(done), end: point(done + size[j]), part: partOf(text) }
      done += size[j]
      return word
    })
  })
}

/** Kadhai-la oru part-oda artham vandhaa, adhu endha part? */
export function partFinder(l: Lesson) {
  if (l.parts.length < 2) return () => undefined
  const keys = l.parts.flatMap((p, part) =>
    p.meaningTanglish.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2).map((word) => ({ word, part })),
  )
  return (text: string) => {
    const bit = text.toLowerCase().match(/[a-z]+/)?.[0]
    return bit ? keys.find((k) => bit === k.word || (k.word.length > 4 && bit.startsWith(k.word)))?.part : undefined
  }
}

export function timing(l: Lesson, known?: Cue): Timing {
  const cue = known ?? guessCue(l)
  // Kadhai scene-la vara cards: munnaadi nadandhadhu (irundhaa), appuram ovvoru line
  const before = l.before && cue.before
  const cards = before ? [before, ...cue.story] : cue.story
  const last = cards.length - 1
  const lineStart = (i: number) => cards[i][0][0]
  const lineEnd = (i: number) => cards[i].at(-1)![1]

  const quizAt = cue.quiz[0][0]
  const total = cue.dur + TAIL

  // Sentence mudinja udanae odaadhu: konjam nikkum (kannu paakka), appuram medhuva adutha scene.
  const leave = (end: number, next: number) => end + Math.min(0.45, (next - end) * 0.3)
  const lineAt = cards.map((_, i) => leave(i ? lineEnd(i - 1) : Math.max(cue.parts.at(-1)![1], cue.ja.at(-1)![1]), lineStart(i)))
  const join = leave(lineEnd(last), cue.combine[0])
  const recall = Math.max(leave(cue.example[1], quizAt), quizAt - 1)
  const starts = [0, leave(cue.hook[1], cue.parts[0][0]), lineAt[0], join, cue.reveal - 0.05, recall]
  const scenes = starts.map((s, i) => (starts[i + 1] ?? total) - s)

  const partOf = partFinder(l)
  // Voice: "solluradhu plus naakku serndhaa, pesuradhu!" Screen: "solluradhu + naakku = pesuradhu!"
  const names = l.parts.length > 1 ? l.parts.map((p) => p.meaningTanglish) : [l.kanji]
  const letters = names.map((n) => n.length + 5)
  const span = (cue.reveal - cue.combine[0]) / (letters.reduce((a, b) => a + b, 0) + 5)
  let from = cue.combine[0]
  const combine = names.flatMap((text, i): Word[] => {
    const start = from
    from += letters[i] * span
    const word = { text, at: start, end: start + text.length * span, part: l.parts.length > 1 ? i : undefined }
    return i ? [{ text: '+', at: start - 4 * span, end: start }, word] : [word]
  })
  combine.push({ text: '=', at: from, end: cue.reveal }, { text: `${l.meaningTanglish}!`, at: cue.reveal, end: cue.combine[1] })
  const line = (text: string, i: number, spans: [number, number][], part: typeof partOf): Line =>
    ({ start: lineAt[i], end: lineAt[i + 1] ?? join, voice: lineStart(i), words: spread(text, spans, part) })
  return {
    combine,
    example: [
      { text: l.exampleWord, at: cue.example[0] - 0.1, end: cue.example[0] },
      { text: '=', at: cue.example[0] - 0.05, end: cue.example[0] },
      { text: l.exampleMeaningTanglish, at: cue.example[0], end: cue.example[1] },
    ],
    cue, hasVoice: !!known, starts, scenes, total,
    before: before && line(l.before!.line, 0, before.slice(1), () => undefined),
    lines: l.storyTanglish.map((text, i) => line(text, before ? i + 1 : i, cue.story[i], partOf)),
    hook: spread('Indha kanji epdi nyabagam vechukuradhu?', [cue.hook], () => undefined),
    quiz: spread(l.quizQuestion, cue.quiz, partOf),
  }
}
