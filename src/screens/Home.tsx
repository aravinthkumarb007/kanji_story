// Mudhal screen: adutha kadhai, search, ella kanji.
import { memo, useDeferredValue, useMemo, useState } from 'react'
import { propSvg } from '../anim/props'
import { PracticeGrid } from '../anim/Stage'
import { Icon } from '../components/Icon'
import { Maru } from '../components/Maru'
import { chapterAt, chapters, checkKanji, glyphOf, lessons, levelOf } from '../data'
import { plainForms, romaji, toHiragana } from '../lib/romaji'
import type { Lesson } from '../types'

const filters = {
  ellam: 'Ellaam',
  N5: 'N5',
  N4: 'N4',
  micham: 'Innum irukku',
  mudinjidhu: 'Mudinjidhu',
} as const
type Filter = keyof typeof filters

// Search-ku: kanji, artham, reading, romaji ellaam onna.
const index = new Map(
  lessons.map((l) => {
    const kana = [...l.reading.split(/[、/]/).map((r) => r.replace(/[（） ]/g, '')), l.exampleReading]
    const all = [...kana, ...kana.flatMap(plainForms)]
    return [l.kanji, [l.no, l.kanji, l.meaningTanglish, l.exampleWord, l.exampleMeaningTanglish, ...all.map(toHiragana), ...all.map(romaji)].join(' ').toLowerCase()]
  }),
)

const Card = memo(function Card({ lesson, learned }: { lesson: Lesson; learned: boolean }) {
  return (
    <a className="cell" href={`#kanji-${lesson.no}`}>
      <span className="cell-kanji" lang="ja">{lesson.kanji}{learned && <Maru />}</span>
      <small>{lesson.meaningTanglish}</small>
      {learned && <span className="sr">Mudinjidhu</span>}
    </a>
  )
})

/** Adutha kanji, real stroke order-la thaana ezhudhum. */
function Writing({ lesson }: { lesson: Lesson }) {
  const glyph = glyphOf(lesson.kanji)
  const each = glyph ? Math.min(0.32, 2.6 / glyph.strokes.length) : 0
  return (
    <div className="writing">
      <PracticeGrid />
      <svg className="kanji-svg" viewBox="0 0 109 109" role="img" aria-label={lesson.kanji}>
        {glyph
          ? glyph.strokes.map((d, i) => <path key={i} d={d} pathLength={1} style={{ animationDelay: `${0.4 + i * each}s`, animationDuration: `${each}s` }} />)
          : <text x="54.5" y="88" fontSize="92" textAnchor="middle" fill="currentColor" stroke="none">{lesson.kanji}</text>}
      </svg>
    </div>
  )
}

const Sheet = ({ list, done }: { list: Lesson[]; done: Set<string> }) => (
  <div className="sheet">{list.map((l) => <Card key={l.kanji} lesson={l} learned={done.has(l.kanji)} />)}</div>
)

export function Home({ learned }: { learned: string[] }) {
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<Filter>('ellam')
  const query = useDeferredValue(text.trim().toLowerCase())
  const done = useMemo(() => new Set(learned), [learned])
  const count = lessons.filter((l) => done.has(l.kanji)).length
  const next = lessons.find((l) => !done.has(l.kanji)) ?? lessons[0]

  const list = useMemo(() => {
    const words = toHiragana(query).split(/\s+/)
    const found = lessons.filter((l) => {
      if (filter === 'mudinjidhu' && !done.has(l.kanji)) return false
      if (filter === 'micham' && done.has(l.kanji)) return false
      if ((filter === 'N5' || filter === 'N4') && levelOf(l.no) !== filter) return false
      return words.every((w) => index.get(l.kanji)!.includes(w))
    })
    // Exact kanji illana number type pannaa adhu mudhal-la varum
    const exact = (l: Lesson) => +(l.kanji === query || String(l.no) === query)
    return query ? found.sort((a, b) => exact(b) - exact(a)) : found
  }, [query, filter, done])

  const levels = (['N5', 'N4'] as const).map((level) => ({ level, items: list.filter((l) => levelOf(l.no) === level) }))
  const split = !query && filter === 'ellam'

  return (
    <>
      <header className="hero">
        <nav className="bar">
          <b className="brand"><img src="./icon.svg" alt="" width="30" height="30" /> Kanji Kadhai</b>
          <div className="count" role="img" aria-label={`${lessons.length}-la ${count} mudinjidhu`}>
            <i><em style={{ width: `${(count / lessons.length) * 100}%` }} /></i>
            <span><b>{count}</b> / {lessons.length} mudinjidhu</span>
          </div>
        </nav>
        <div className="hero-in">
          <div className="hero-text">
            <h1><span>Orae kadhai.</span> <span>320 kanji.</span></h1>
            <p className="before">
              <b>{next.before ? 'Munnaadi nadandhadhu' : `Paguthi 1: ${chapters[0].title}`}</b>
              {next.before?.line ?? 'Kutti-ku Thatha-kitta irundhu oru petti varudhu. Anga irundhu kadhai aarambam.'}
            </p>
            <a className="btn primary big" href={`#kanji-${next.no}`}><Icon name="play" /> {count ? 'Adutha kadhai' : 'Mudhal kadhai'}</a>
          </div>
          <a className="next" href={`#kanji-${next.no}`} aria-label={`${next.kanji}, ${next.meaningTanglish}`}>
            <Writing key={next.kanji} lesson={next} />
            <span className="next-info">
              <b>{next.meaningTanglish}</b>
              <span lang="ja">{next.exampleReading}</span>
            </span>
          </a>
        </div>
      </header>

      <main className="home">
        <div className="tools">
          <label className="search">
            <Icon name="search" />
            <input id="thedu" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Thedu: 話, hanasu, pesuradhu" aria-label="Kanji thedu" autoComplete="off" />
          </label>
          <div className="chips" role="group" aria-label="Filter">
            {(Object.keys(filters) as Filter[]).map((f) => (
              <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{filters[f]}</button>
            ))}
          </div>
        </div>

        {!list.length ? (
          <div className="empty">
            <div dangerouslySetInnerHTML={{ __html: propSvg(filter === 'micham' && !query ? 'happy' : 'shock')! }} />
            <p>{query ? `"${text}" kedaikkala. Vera word potu paaru.` : filter === 'mudinjidhu' ? 'Innum edhuvum mudikkala. Oru kadhai paaru!' : 'Ellaam mudinjidhu! Nee sema!'}</p>
          </div>
        ) : split ? (
          levels.map(({ level, items }) => (
            <section key={level}>
              <h2>JLPT {level} <span>{items.filter((l) => done.has(l.kanji)).length} / {items.length}</span></h2>
              {chapters.map((c, i) => ({ ...c, i, own: items.filter((l) => chapterAt(l.no) === i) })).filter((c) => c.own.length).map((c) => (
                <div key={c.from}>
                  <h3><small>Paguthi {c.i + 1}, kanji {c.own[0].no}-{c.own.at(-1)!.no}</small>{c.title}</h3>
                  <Sheet list={c.own} done={done} />
                </div>
              ))}
            </section>
          ))
        ) : <Sheet list={list} done={done} />}
      </main>

      <footer className="foot">
        <a href="#paarkanum">Check pannanum: {checkKanji.size} kanji</a>
        <p>Kanji kodu data: <a href="https://kanjivg.tagaini.net">KanjiVG</a>, Ulrich Apel. Licence CC BY-SA 3.0. Colour maathi, parts-a pirichurukom.</p>
      </footer>
    </>
  )
}
