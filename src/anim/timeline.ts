// ORAE animation template. Ella kanji-kum idhu dhaan.
// Kanji maarinaa data mattum maarum. Indha file-a maatha theva illa.
//
// Kadhai: kanji ezhudhurom -> parts-a pirikkurom -> kamishibai (Japanese padam-card kadhai) ->
// parts thirumbi vandhu sernthu kanji aagum -> artham -> nyabagam irukka?
// Neram ellaam timing.ts-la irundhu varudhu, adhu voice-la irundhu varudhu.
import gsap from 'gsap'
import { play } from '../lib/sound'
import type { Lesson } from '../types'
import { actions, parseAct } from './actions'
import type { Line, Timing, Word } from './timing'

interface Slot { x: number; y: number; w: number; h: number }
/** Stage agalam = 100. Ovvoru part-um "Parts" scene-la nikkura tile (naduvula x, y). */
export function slotFor(count: number, i: number): Slot {
  if (count <= 2) return { x: i ? 73 : 27, y: 46, w: 41, h: 62 }
  if (count === 3) return { x: 18.5 + i * 31.5, y: 46, w: 29, h: 58 }
  return { x: i % 2 ? 73.5 : 26.5, y: i < 2 ? 24 : 68, w: 44, h: 41 }
}
/** Kadhai nadakkumbodhu parts mela chinna chip-a nikkum. */
export const dockFor = (count: number, i: number) => ({ x: 50 + (i - (count - 1) / 2) * 15, y: 11, w: 12.5 })

// Periya kanji stage-la irukkura edam (Stage.css-la irukkura .board .glyph-um idhe number).
const GLYPH = { left: 20, top: 16, size: 60 }
const VIEW = 109 // KanjiVG viewBox
const UNIT = VIEW / GLYPH.size
const INK = '#18203F'
const GHOST = '#C9D0DF'

export function buildTimeline(root: HTMLElement, lesson: Lesson, t: Timing) {
  const [, split, story, combine, meaning, recall] = t.starts
  const $ = gsap.utils.selector(root)
  const parts = $('.board .part') as unknown as SVGGElement[]
  const strokes = ($('.board .stroke') as unknown as SVGPathElement[]).sort((a, b) => +a.dataset.i! - +b.dataset.i!)
  const pen = $('.pen')
  const splits = lesson.parts.length > 1
  /** Adutha sentence aarambikkura varaikkum irukkura neram-la medhuva nagarum. */
  const glide = (from: number, voice: number) => Math.min(1, Math.max(0.5, voice - from))
  const tl = gsap.timeline({ paused: true, defaults: { immediateRender: false } })

  gsap.set($('.tile, .tile .name, .tile .ja, .chip, .picture, .cards, .cap, .meaning, .recall, .ring, .pen, .actor, .actor-shadow, .m-item, .stroke-count'), { autoAlpha: 0 })

  // Voice innum sollaadha words mangalaa irukkum. Kanji innum ezhudhala.
  gsap.set($('.cap .w'), { opacity: 0.26 })
  if (strokes.length) gsap.set(strokes, { opacity: 0, strokeDasharray: '1 2', strokeDashoffset: 1 })
  // Part-oda naduvula irundhu perusaagum. Orae thadava mattum set pannanum, illana GSAP idam maathidum.
  parts.forEach((part) => {
    const box = part.getBBox()
    gsap.set(part, { svgOrigin: `${box.x + box.width / 2} ${box.y + box.height / 2}` })
  })

  /** Subtitle: line varum, voice sollumbodhu ovvoru word-um theliyum. */
  const caption = (name: string, words: Word[], from: number, to?: number) => {
    const cap = $(`.cap-${name}`)
    tl.fromTo(cap, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'sine.out' }, from)
    $(`.cap-${name} .w`).forEach((el, i) => {
      const w = words[i]
      tl.fromTo(el, { opacity: 0.26 }, { opacity: 1, duration: Math.min(0.25, Math.max(0.08, w.end - w.at)), ease: 'none' }, w.at)
    })
    if (to) tl.to(cap, { autoAlpha: 0, duration: 0.3 }, to - 0.05)
  }

  /** Real stroke order-la kanji ezhudhurom. Pena munai kooda pogum. */
  const write = (at: number, time: number, colour: string) => {
    if (!strokes.length) {
      tl.fromTo($('.board .glyph'), { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.5 }, at)
      return
    }
    // Neela kodu-ku konjam adhigam neram
    const long = strokes.map((s) => s.getTotalLength())
    const all = long.reduce((a, b) => a + b + 14, 0)
    const pace = Math.min(time / all, 0.015)
    let now = at
    tl.set(strokes, { opacity: 0, strokeDasharray: '1 2', strokeDashoffset: 1, stroke: colour }, at - 0.02)
    tl.set($('.board .glyph'), { autoAlpha: 1 }, at)
    tl.to(pen, { autoAlpha: 1, duration: 0.1 }, at)
    strokes.forEach((s, i) => {
      const time = long[i] * pace
      const spot = { p: 0 }
      const move = () => {
        const { x, y } = s.getPointAtLength(spot.p * long[i])
        pen[0]?.setAttribute('transform', `translate(${x} ${y})`)
      }
      tl.set(s, { opacity: 1 }, now)
      tl.to(s, { strokeDashoffset: 0, duration: time, ease: 'sine.inOut' }, now)
      tl.fromTo(spot, { p: 0 }, { p: 1, duration: time, ease: 'sine.inOut', onUpdate: move }, now)
      tl.set($('.stroke-count b'), { textContent: i + 1 }, now)
      now += time + 14 * pace
    })
    tl.to(pen, { autoAlpha: 0, duration: 0.2 }, now)
  }

  /** Oru part-a stage-la indha idathukku kondu po. */
  const place = (part: SVGGElement, x: number, y: number, size: number) => {
    const box = part.getBBox()
    const cx = box.x + box.width / 2
    const cy = box.y + box.height / 2
    return {
      x: (x - GLYPH.left) * UNIT - cx,
      y: (y - GLYPH.top) * UNIT - cy,
      scale: Math.min(1.35, (size * UNIT) / Math.max(box.width, box.height, 12)),
    }
  }

  // ---- 1. Kelvi: grid varum, kanji-a kodu kodu-a ezhudhurom ----
  tl.fromTo($('.grid path')[0], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.out' }, 0)
  tl.fromTo($('.grid .dash'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.15)
  tl.to($('.stroke-count'), { autoAlpha: 1, duration: 0.2 }, 0.2)
  write(0.25, split - 0.4, INK)
  caption('hook', t.hook, 0.02, split)
  tl.to($('.stroke-count'), { autoAlpha: 0, duration: 0.2 }, split - 0.05)

  // ---- 2. Parts ----
  const spoken = t.cue.parts.map((p) => p[0])
  const open = glide(split, spoken[0])
  if (splits) {
    tl.to($('.grid'), { autoAlpha: 0, duration: 0.5 }, split)
    tl.call(play, ['whoosh'], split)
    parts.forEach((part, i) => {
      const s = slotFor(parts.length, i)
      const tile = $(`.tile-${i}`)
      const colour = lesson.parts[i].colour
      // Kanji pirinju, ovvoru part-um thani tile-ku pogum. Innum saambal colour dhaan.
      tl.to(part, { ...place(part, s.x, s.y - s.h * (parts.length > 3 ? 0.22 : 0.24), Math.min(s.w * 0.6, s.h * 0.38)), duration: open, ease: 'power2.inOut' }, split)
      tl.to(part.querySelectorAll('.stroke'), { stroke: GHOST, duration: open * 0.6 }, split)
      tl.fromTo(tile, { autoAlpha: 0, scale: 0.86, yPercent: 0 }, { autoAlpha: 1, scale: 1, duration: open * 0.7, ease: 'power2.out' }, split + open * 0.3)
      // Voice andha part-a sollumbodhu: colour varum, artham varum
      const at = spoken[i]
      tl.call(play, ['pop'], at)
      tl.to(part.querySelectorAll('.stroke'), { stroke: colour, duration: 0.4 }, at)
      tl.to(part, { scale: '*=1.12', duration: 0.35, repeat: 1, yoyo: true, ease: 'sine.inOut' }, at)
      tl.fromTo($(`.tile-${i} .edge`), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, at)
      tl.fromTo($(`.tile-${i} .name`), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, at)
      // Adhukku appuram Japanese-la adhukku enna word nu varum
      const ja = t.cue.ja[i][0]
      tl.fromTo($(`.tile-${i} .ja`), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, ja - 0.1)
      tl.to(part, { scale: '*=1.12', duration: 0.35, repeat: 1, yoyo: true, ease: 'sine.inOut' }, ja)
    })
    tl.to($('.board .rest .stroke'), { opacity: 0, duration: 0.4 }, split)
  } else {
    // Pirikka mudiyaadha kanji: padam varum, adhu mela kanji-a varaivom
    const colour = lesson.parts[0].colour
    const picture = $('.picture')
    const draw = split + (picture.length ? 1.2 : 0.2)
    if (picture.length) {
      tl.to($('.board .glyph'), { autoAlpha: 0, duration: 0.35 }, split)
      tl.fromTo(picture, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'back.out(1.2)' }, split + 0.15)
      tl.call(play, ['pop'], split)
      tl.to(picture, { opacity: 0.22, duration: 0.7 }, draw)
      tl.to(picture, { autoAlpha: 0, duration: 0.4 }, story)
    }
    write(draw, Math.max(0.5, story - draw - 0.3), colour)
  }
  const said = t.cue.ja.map(([start]) => start - 0.15)
  caption('parts', [], split + 0.1, said[0])
  said.forEach((from, i) => caption(`ja-${i}`, [], from, said[i + 1] ?? story))

  // ---- 3. Kadhai: kamishibai. Oru line = oru padam card ----
  const pages = pagesOf(lesson, t)
  const up = glide(story, pages[0].voice)
  tl.set($('.cards'), { autoAlpha: 1 }, story)
  tl.fromTo($('.cards'), { yPercent: 104 }, { yPercent: 0, duration: up, ease: 'power2.inOut' }, story)
  tl.call(play, ['whoosh'], story)
  if (splits) {
    parts.forEach((part, i) => {
      const d = dockFor(parts.length, i)
      tl.to(part, { ...place(part, d.x, d.y, d.w * 0.66), duration: up, ease: 'power2.inOut' }, story)
      tl.fromTo($(`.chip-${i}`), { autoAlpha: 0, scale: 0.6, y: 0 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power2.out' }, story + up * 0.6)
    })
  } else tl.to($('.board'), { autoAlpha: 0, duration: 0.25 }, story)
  tl.set($('.tile'), { autoAlpha: 0 }, story + up)
  tl.set($('.grid'), { autoAlpha: 0 }, story + up * 0.7)

  pages.forEach((line, i) => {
    const card = `.card-${i}`
    const voice = line.voice
    const end = line.words.at(-1)!.end
    // Camera medhuva kitta pogum, malai pinnaadi nagarum
    const next = pages[i + 1]?.voice ?? t.cue.combine[0]
    const slide = glide(line.end, next)
    const long = line.end - line.start + slide
    tl.fromTo($(`${card} .scene`), { scale: 1 }, { scale: 1.07, duration: long, ease: 'none' }, line.start)
    tl.fromTo($(`${card} .far`), { x: 3 }, { x: -3, duration: long, ease: 'none' }, line.start)
    tl.fromTo($(`${card} .near`), { x: 6 }, { x: -6, duration: long, ease: 'none' }, line.start)
    tl.fromTo($(`${card} .mist`), { x: -8 }, { x: 8, duration: long, ease: 'none' }, line.start)

    const items = parseAct(line.act)
    const actors = $(`${card} .actor`)
    const shadows = $(`${card} .actor-shadow`)
    items.forEach(({ action }, j) => {
      const late = Math.min(j * 0.5, (end - voice) * 0.4)
      const run = actions[action] ?? actions.pop
      run({ tl, el: actors[j], shadow: shadows[j], at: voice - 0.1 + late, dur: Math.max(1.4, line.end - voice + 0.3 - late) })
    })
    caption(line.name, line.words, line.start + 0.2, line.end + 0.1)
    // Kadhai-la oru part-a sonnaa, mela irukkura andha chip thulli kaatum
    for (const w of line.words) {
      if (w.part === undefined) continue
      tl.to(parts[w.part], { scale: '*=1.2', duration: 0.3, repeat: 1, yoyo: true, ease: 'sine.inOut' }, w.at)
      tl.fromTo($(`.chip-${w.part}`), { boxShadow: `0 0 0 0cqw ${lesson.parts[w.part].colour}` }, { boxShadow: `0 0 0 .9cqw ${lesson.parts[w.part].colour}`, duration: 0.3, repeat: 1, repeatDelay: 0.3, yoyo: true }, w.at)
    }
    // Card-a idadhu pakkam izhuthaa adutha card theriyum
    tl.call(play, ['whoosh'], line.end)
    tl.to($(card), { xPercent: -106, rotation: -2, duration: slide, ease: 'power2.inOut' }, line.end)
    tl.set($(card), { autoAlpha: 0 }, line.end + slide)
  })

  // ---- 4. Serkkurom: voice sollura order-la parts thirumbi vandhu kanji aagum ----
  tl.to($('.grid'), { autoAlpha: 1, duration: 0.5 }, combine)
  if (splits) {
    parts.forEach((part, i) => {
      const at = t.combine.filter((w) => w.part === i)[0].at
      tl.call(play, ['pop'], at)
      tl.to(part, { x: 0, y: 0, scale: 1, duration: 0.8, ease: 'power2.inOut' }, at - 0.15)
      tl.to($(`.chip-${i}`), { autoAlpha: 0, scale: 0.6, duration: 0.4 }, at - 0.15)
    })
    tl.set($('.board .rest .stroke'), { stroke: '#8A94AC' }, combine)
    tl.to($('.board .rest .stroke'), { opacity: 1, duration: 0.35 }, meaning - 0.4)
  } else {
    tl.set($('.board'), { autoAlpha: 1 }, combine + 0.3)
    tl.fromTo($('.board'), { scale: 0.85 }, { scale: 1, duration: 0.8, ease: 'power2.out' }, combine + 0.3)
  }
  caption('combine', t.combine, combine + 0.3, t.cue.example[0] - 0.35)
  tl.set($('.cards'), { autoAlpha: 0 }, combine + 1)

  // ---- 5. Artham: voice "pesuradhu!" nu sollumbodhu artham varum ----
  tl.call(play, ['boing'], meaning)
  tl.fromTo($('.ring'), { autoAlpha: 1, scale: 0.4 }, { autoAlpha: 0, scale: 1.3, duration: 1.1, ease: 'power2.out' }, meaning)
  tl.fromTo($('.board'), { xPercent: 0, yPercent: 0, scale: 1 }, { xPercent: -35, yPercent: -25, scale: 0.6, duration: 0.9, ease: 'power2.inOut' }, meaning + 0.05)
  tl.set($('.meaning'), { autoAlpha: 1 }, meaning)
  const item = (name: string, at: number) =>
    tl.fromTo($(name), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.65, ease: 'power2.out' }, at)
  item('.m-text', meaning + 0.15)
  item('.m-reading', meaning + 0.75)
  item('.m-example', t.cue.example[0] - 0.4)
  tl.call(play, ['pop'], t.cue.example[0] - 0.4)
  caption('example', t.example, t.cue.example[0] - 0.25, recall)

  // ---- 6. Nyabagam: artham maraiyum, kelvi varum. Inga user tap pannanum ----
  tl.to($('.meaning'), { autoAlpha: 0, duration: 0.45 }, recall)
  tl.to($('.board'), { xPercent: 0, yPercent: -19, scale: 0.72, duration: 0.95, ease: 'power2.inOut' }, recall)
  if (strokes.length) tl.to(strokes, { stroke: INK, duration: 0.7 }, recall)
  tl.fromTo($('.recall'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, recall + 0.6)
  caption('quiz', t.quiz, recall + 0.35)

  tl.set({}, {}, t.total)
  // Oru thadava full-a ottinaa, ella tween-um correct-a aarambikkum idam therinjidum. Appo pinnaadi thaavinaalum sari-ya varum.
  tl.time(t.total, true).time(0, true)
  return tl
}

/** Kadhai cards: mudhalla munnaadi episode-la nadandhadhu, appuram indha episode-oda lines. */
export const pagesOf = (l: Lesson, t: Timing): (Line & { name: string; act: string })[] => [
  ...(t.before ? [{ ...t.before, name: 'before', act: l.before?.act ?? 'happy:still' }] : []),
  ...t.lines.map((line, i) => ({ ...line, name: `line-${i}`, act: l.acts?.[i] ?? defaultAct(l, i) })),
]

/** acts illana: andha andha part-ae vandhu nadikkum. */
export const defaultAct = (l: Lesson, i: number) => (i < l.parts.length ? `p${i + 1}:pop` : 'k:jump')
