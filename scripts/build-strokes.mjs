// KanjiVG SVG files-a padichu, app-ku theva-yaana stroke data-va (src/data/strokes.json) uruvaakkum.
//
// Enna pannudhu:
//  1. src/data/lessons/*.json ellaathaiyum padikkum.
//  2. Ovvoru kanji-kum kanjivg/<code>.svg edukkum. File illana GitHub-la irundhu download pannum.
//  3. Lesson-la irukkura parts-a KanjiVG group-oda match pannum.
//  4. Match aagaadha vishayatha src/data/check-auto.json-la ezhudhum. Edhaiyum guess pannaadhu.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const svgDir = join(root, 'kanjivg')
const lessonDir = join(root, 'src/data/lessons')
const remote = 'https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/'

/** Kanji-oda KanjiVG file. Local-la illana download. Kedaikkalana null. */
async function loadSvg(kanji) {
  const name = kanji.codePointAt(0).toString(16).padStart(5, '0') + '.svg'
  const file = join(svgDir, name)
  if (existsSync(file)) return readFileSync(file, 'utf8')
  try {
    const res = await fetch(remote + name)
    if (!res.ok) return null
    const text = await res.text()
    mkdirSync(svgDir, { recursive: true })
    writeFileSync(file, text)
    return text
  } catch {
    return null
  }
}

/** SVG text -> strokes list + groups list. Group = { names, id, strokes: [1,2..] } */
function parseSvg(svg) {
  const body = svg.slice(svg.indexOf('kvg:StrokePaths'), svg.indexOf('kvg:StrokeNumbers'))
  const strokes = []
  const groups = []
  const open = []
  for (const tag of body.matchAll(/<g\b([^>]*)>|<\/g>|<path\b([^>]*?)\/?>/g)) {
    if (tag[0] === '</g>') open.pop()
    else if (tag[0].startsWith('<g')) {
      const attr = (n) => tag[1].match(new RegExp(`kvg:${n}="([^"]*)"`))?.[1]
      const g = { element: attr('element'), original: attr('original'), number: attr('number') ?? '', part: attr('part'), strokes: [] }
      groups.push(g)
      open.push(g)
    } else {
      strokes.push(tag[2].match(/\bd="([^"]*)"/)[1])
      for (const g of open) g.strokes.push(strokes.length)
    }
  }
  // Oru component rendu thundaa irundhaa (part="1", part="2") onna serkkanum. Example: 囗
  const merged = []
  for (const g of groups) {
    const first = g.part && g.part !== '1' && merged.find((m) => m.part && m.element === g.element && m.number === g.number)
    if (first) first.strokes = [...new Set([...first.strokes, ...g.strokes])].sort((a, b) => a - b)
    else merged.push({ ...g })
  }
  return { strokes, groups: merged }
}

const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i])

const lessons = readdirSync(lessonDir)
  .filter((f) => f.endsWith('.json'))
  .sort()
  .flatMap((f) => JSON.parse(readFileSync(join(lessonDir, f), 'utf8')))

const out = {}
const checks = []
const flag = (kanji, kaaranam) => checks.push({ kanji, vagai: 'parts', kaaranam })

for (const lesson of lessons) {
  const { kanji, parts } = lesson
  const svg = await loadSvg(kanji)
  if (!svg) {
    // SVG illa: app periya text-a kaatum. Pirikka maatom.
    flag(kanji, 'KanjiVG-la indha kanji kedaikkala. Periya text mattum kaaturom.')
    continue
  }
  const { strokes, groups } = parseSvg(svg)
  const used = new Set()
  const partStrokes = parts.map((part) => {
    let list
    if (part.strokes) {
      list = part.strokes
      if (!groups.some((g) => same(g.strokes, list)))
        flag(kanji, `"${part.text}" part-ku KanjiVG-la thani group illa. Kodu number vechu naama pirichom.`)
    } else {
      const g = groups.find((g) => (g.element === part.text || g.original === part.text) && !g.strokes.every((s) => used.has(s)))
      if (!g) {
        flag(kanji, `"${part.text}" part KanjiVG-la kedaikkala.`)
        return []
      }
      list = g.strokes
    }
    list = list.filter((s) => !used.has(s))
    list.forEach((s) => used.add(s))
    return list.map((s) => s - 1)
  })
  const rest = strokes.map((_, i) => i).filter((i) => !used.has(i + 1))
  if (rest.length) flag(kanji, `${rest.length} kodu endha part-layum illa. Adha saambal colour-la kaaturom.`)
  out[kanji] = { strokes, parts: partStrokes, rest }
}

writeFileSync(join(root, 'src/data/strokes.json'), JSON.stringify(out))
writeFileSync(join(root, 'src/data/check-auto.json'), JSON.stringify(checks, null, 1) + '\n')
console.log(`Strokes ready: ${Object.keys(out).length}/${lessons.length} kanji. Auto check: ${checks.length}.`)
