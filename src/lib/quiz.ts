// Quiz kelvigal. Ellaam lesson data-la irundhu thaana varum.
import type { Lesson } from '../types'
import { romaji } from './romaji'

export interface Option {
  text: string
  /** Japanese text-a? (font + lang-ku) */
  jp?: boolean
  sub?: string
  right: boolean
  /** Idha select pannaa kaatura kaaranam. */
  reason: string
}

export interface Question {
  ask: string
  /** Periya-va kaatura kanji / word. */
  show?: { text: string; highlightPart?: number }
  options: Option[]
}

/** Artham romba kitta irukkura kanji. Idhula rendu, orae kelvi-la vandhaa confuse aagum. */
const similar = [
  '言話語説読呼伝声', '学習勉練教', '所場地', '町市都村京区県', '家屋', '明光早朝昼', '大太', '小少低短', '行去帰進通',
  '問質試験題調究', '始元先前', '店屋業', '品物料', '室内中', '仕働事用業使', '歩走足止', '歌楽音声', '界世国', '休寝',
  '私自', '人者員民', '上高', '下低降', '医病薬院', '思考意心気', '着服', '夕夜暗', '父母親', '林森木', '起立',
  '送運', '画写図映', '売買貸借', '海洋', '池川水', '来着', '多全部', '建工作', '取拾持受',
]

const words = (l: Lesson) =>
  l.meaningTanglish
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .split(/[^a-z]+/)
    .filter((w) => w.length > 2)

/** Rendu kanji-kum orae maadhiri artham irukka? */
export function tooClose(a: Lesson, b: Lesson) {
  const wa = words(a)
  return (
    a.kanji === b.kanji ||
    words(b).some((w) => wa.includes(w)) ||
    similar.some((g) => g.includes(a.kanji) && g.includes(b.kanji))
  )
}

export function shuffle<T>(list: T[], random = Math.random): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Orae value rendu thadava varaama n per edukkum. */
function pick(pool: Lesson[], n: number, key: (l: Lesson) => string, avoid: string[], random: () => number) {
  const seen = new Set(avoid)
  const out: Lesson[] = []
  for (const l of shuffle(pool, random)) {
    if (seen.has(key(l))) continue
    // Thappana options-um onnu-kku onnu vera maadhiri irukkanum.
    if (out.some((o) => tooClose(o, l))) continue
    seen.add(key(l))
    out.push(l)
    if (out.length === n) break
  }
  return out
}

/** "solluradhu + naakku" */
export const sum = (l: Lesson) => l.parts.map((p) => p.meaningTanglish).join(' + ')

const splits = (l: Lesson) => l.parts.length > 1

export function makeQuiz(l: Lesson, all: Lesson[], random = Math.random): Question[] {
  const others = all.filter((o) => !tooClose(l, o))
  const reading = `${l.exampleReading} (${romaji(l.exampleReading)})`
  const why = splits(l) ? `${sum(l)} serndhu "${l.meaningTanglish}" aachu.` : `Kadhai nyabagam irukka? ${l.storyTanglish.at(-1)}`

  // 1. Artham
  const meaning: Question = {
    ask: 'Indha kanji-ku enna artham?',
    show: { text: l.kanji },
    options: shuffle(
      [
        { text: l.meaningTanglish, right: true, reason: why },
        ...pick(others, 3, (o) => o.meaningTanglish, [l.meaningTanglish], random).map((o) => ({
          text: o.meaningTanglish,
          right: false,
          reason: `"${o.meaningTanglish}" na adhu ${o.kanji}. ${l.kanji} na "${l.meaningTanglish}". ${why}`,
        })),
      ],
      random,
    ),
  }

  // 2. Reading. Alavu kitta irukkura words-a mudhal-la edukkurom, appo dhaan challenge.
  const near = others
    .filter((o) => !o.exampleWord.includes(l.kanji) && !l.exampleWord.includes(o.kanji))
    .filter((o) => !l.reading.includes(o.exampleReading))
    .sort(
      (a, b) =>
        Math.abs(a.exampleReading.length - l.exampleReading.length) -
        Math.abs(b.exampleReading.length - l.exampleReading.length),
    )
    .slice(0, 60)
  const read: Question = {
    ask: 'Indha word-a epdi padikkanum?',
    show: { text: l.exampleWord },
    options: shuffle(
      [
        { text: l.exampleReading, sub: romaji(l.exampleReading), jp: true, right: true, reason: `${l.exampleWord} = ${reading}. Artham: ${l.exampleMeaningTanglish}.` },
        ...pick(near, 3, (o) => o.exampleReading, [l.exampleReading], random).map((o) => ({
          text: o.exampleReading,
          sub: romaji(o.exampleReading),
          jp: true,
          right: false,
          reason: `${o.exampleReading} na adhu ${o.exampleWord}. ${l.exampleWord} = ${reading}.`,
        })),
      ],
      random,
    ),
  }

  // 3. Part artham, illana kanji-a kandupidi
  let last: Question
  if (splits(l)) {
    const index = Math.floor(random() * l.parts.length)
    const part = l.parts[index]
    const mine = l.parts.map((p) => p.meaningTanglish)
    const pool = all.flatMap((o) => (splits(o) ? o.parts : []))
    const seen = new Set([part.meaningTanglish])
    const wrong: string[] = []
    // Mudhal-la indha kanji-oda matha parts, appuram vera kanji parts.
    for (const m of [...shuffle(mine, random), ...shuffle(pool.filter((p) => p.text !== part.text), random).map((p) => p.meaningTanglish)]) {
      const clash = m.split(/\W+/).some((w) => w.length > 2 && part.meaningTanglish.split(/\W+/).includes(w))
      if (seen.has(m) || clash) continue
      seen.add(m)
      wrong.push(m)
      if (wrong.length === 3) break
    }
    last = {
      ask: 'Colour-la irukkura part-ku enna artham?',
      show: { text: l.kanji, highlightPart: index },
      options: shuffle(
        [
          { text: part.meaningTanglish, right: true, reason: `Andha part "${part.meaningTanglish}". ${why}` },
          ...wrong.map((m) => ({
            text: m,
            right: false,
            reason: mine.includes(m)
              ? `"${m}" indha kanji-la dhaan irukku, aana adhu vera part. Idhu "${part.meaningTanglish}".`
              : `"${m}" indha kanji-la illa. Andha part "${part.meaningTanglish}".`,
          })),
        ],
        random,
      ),
    }
  } else {
    last = {
      ask: `"${l.meaningTanglish}" endha kanji?`,
      options: shuffle(
        [
          { text: l.kanji, jp: true, right: true, reason: why },
          ...pick(others, 3, (o) => o.kanji, [l.kanji], random).map((o) => ({
            text: o.kanji,
            jp: true,
            right: false,
            reason: `${o.kanji} na "${o.meaningTanglish}". "${l.meaningTanglish}" na ${l.kanji}.`,
          })),
        ],
        random,
      ),
    }
  }
  return [meaning, read, last]
}
