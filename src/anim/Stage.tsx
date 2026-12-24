// Animation-oda ella padangalum inga irukku. Edhu eppo theriyanum nu timeline.ts paathukkum.
import { memo, type CSSProperties, type ReactNode } from 'react'
import { jaOf } from '../data'
import type { Glyph, Lesson } from '../types'
import { romaji } from '../lib/romaji'
import { parseAct } from './actions'
import { propSvg } from './props'
import { Scenery } from './Scenery'
import { dockFor, pagesOf, slotFor } from './timeline'
import type { Timing, Word } from './timing'
import './Stage.css'

/** Kanji SVG. only = andha part mattum colour-la kaatum. */
export function KanjiGlyph({ lesson, glyph, only, plain }: { lesson: Lesson; glyph?: Glyph; only?: number; plain?: boolean }) {
  const colour = (i: number) => (plain ? 'currentColor' : lesson.parts[i].colour)
  return (
    <svg viewBox="0 0 109 109" className="kanji-svg" role="img" aria-label={lesson.kanji}>
      {glyph ? (
        <>
          {glyph.parts.map((list, i) => (
            <g key={i} stroke={only === undefined || only === i ? colour(i) : '#C9D0DF'}>
              {list.map((s) => <path key={s} d={glyph.strokes[s]} />)}
            </g>
          ))}
          <g stroke={plain ? 'currentColor' : '#8A94AC'}>{glyph.rest.map((s) => <path key={s} d={glyph.strokes[s]} />)}</g>
        </>
      ) : (
        <text x="54.5" y="88" fontSize="92" textAnchor="middle" fill="currentColor" stroke="none">{lesson.kanji}</text>
      )}
    </svg>
  )
}

/** Genkou youshi: Japan-la kanji ezhudhi pazhagura kattam. */
export const PracticeGrid = () => (
  <svg className="grid" viewBox="0 0 100 100" aria-hidden="true">
    <path pathLength={1} d="M1 1H99V99H1Z" />
    <path className="dash" d="M50 2V98M2 50H98" />
  </svg>
)

/** Oru padam: props.ts-la irukkura padam, illana p1 (part), k (muzhu kanji). */
function Prop({ name, lesson, glyph }: { name: string; lesson: Lesson; glyph?: Glyph }) {
  if (name === 'k') return <div className="paper-prop"><KanjiGlyph lesson={lesson} glyph={glyph} /></div>
  if (/^p\d$/.test(name)) {
    const i = +name[1] - 1
    if (!glyph) {
      const part = { ...lesson, kanji: lesson.parts[i].text }
      return <div className="paper-prop" style={{ color: lesson.parts[i].colour }}><KanjiGlyph lesson={part} /></div>
    }
    const one = { strokes: glyph.strokes, parts: glyph.parts.map((s, j) => (j === i ? s : [])), rest: [] }
    return <div className="paper-prop"><KanjiGlyph lesson={lesson} glyph={one} /></div>
  }
  return <div dangerouslySetInnerHTML={{ __html: propSvg(name) ?? '' }} />
}

/** "kanji-ku" rendu line-a udaiyaama irukka, hyphen pakkathula kannuku theriyaadha "ottu" letter. */
export const noBreak = (text: string) => text.replace(/-/g, '-\u2060')

const hasJapanese = (s: string) => /[぀-ヿ一-鿿]/.test(s)

function Caption({ name, words, lesson, children, after }: { name: string; words?: Word[]; lesson: Lesson; children?: ReactNode; after?: ReactNode }) {
  return (
    <p className={`cap cap-${name}`}>
      <span>
        {children}
        {words?.map((w, i) => (
          <span key={i}>
            <span className="w" lang={hasJapanese(w.text) ? 'ja' : undefined} style={w.part === undefined ? undefined : { color: lesson.parts[w.part].colour, fontWeight: 700 }}>{noBreak(w.text)}</span>{' '}
          </span>
        ))}
        {after}
      </span>
    </p>
  )
}

const readings = (l: Lesson) => l.reading.split(/[、/]/).map((s) => s.trim()).filter(Boolean)

/** Periya text screen-ku velila pogaama irukka size kuraikkurom. */
const fit = (text: string, width: number, big: number, small: number): CSSProperties => {
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length))
  return { fontSize: `${Math.max(small, Math.min(big, (width * 1.6) / Math.max(longest, text.length / 1.9)))}cqw` }
}

export const Stage = memo(function Stage({ lesson, glyph, time, children }: { lesson: Lesson; glyph?: Glyph; time: Timing; children?: ReactNode }) {
  const { parts } = lesson
  const splits = parts.length > 1
  const ja = jaOf(lesson)
  return (
    <>
      <div className="window">
        {splits && parts.map((p, i) => {
          const s = slotFor(parts.length, i)
          return (
            <div key={i} className={`tile tile-${i}`} style={{ left: `${s.x - s.w / 2}cqw`, top: `${s.y - s.h / 2}cqw`, width: `${s.w}cqw`, height: `${s.h}cqw`, color: p.colour }}>
              <p className="name" style={fit(p.meaningTanglish, s.w - 4, 6, 3.7)}>{p.meaningTanglish}</p>
              {ja[i] && (
                <p className="ja" data-row={parts.length > 3 || undefined}>
                  <span lang="ja" style={{ fontSize: `${Math.min(6.4, (s.w - 5) / (ja[i].word.length + (parts.length > 3 ? 3 : 0)))}cqw` }}>{ja[i].word}</span>
                  <small style={{ fontSize: `${Math.min(3.9, ((s.w - 4) * 1.7) / romaji(ja[i].kana).length)}cqw` }}>{romaji(ja[i].kana)}</small>
                </p>
              )}
              <i className="edge" />
            </div>
          )
        })}
        {lesson.picture && <div className="picture" dangerouslySetInnerHTML={{ __html: propSvg(lesson.picture) ?? '' }} />}

        <div className="cards">
          {pagesOf(lesson, time).map((page, i, all) => {
            const items = parseAct(page.act)
            const past = page.name === 'before'
            const line = i - (all.length - time.lines.length)
            return (
              <div key={i} className={`card card-${i}`} style={{ zIndex: 9 - i }}>
                <div className="scene">
                  {/* Munnaadi nadandhadhu: pazhaya photo colour */}
                  <Scenery look={past ? 3 : line % 3} shape={(lesson.no + line + 3) % 3} />
                  <div className={`actors actors-${Math.min(items.length, 4)}`}>
                    {items.map((item, j) => (
                      <div key={j} className="spot">
                        <i className="actor-shadow" />
                        <div className="actor"><Prop name={item.prop} lesson={lesson} glyph={glyph} /></div>
                      </div>
                    ))}
                  </div>
                </div>
                {past && <p className="past">Munnaadi nadandhadhu</p>}
              </div>
            )
          })}
        </div>

        {splits && parts.map((_, i) => {
          const d = dockFor(parts.length, i)
          return <i key={i} className={`chip chip-${i}`} style={{ left: `${d.x - d.w / 2}cqw`, top: `${d.y - d.w / 2}cqw`, width: `${d.w}cqw`, height: `${d.w}cqw` }} />
        })}
        <div className="ring" />

        {/* Periya kanji. Ella scene-layum idhe dhaan nagarum. */}
        <div className="board">
          <PracticeGrid />
          <svg className="glyph kanji-svg" viewBox="0 0 109 109" role="img" aria-label={lesson.kanji}>
            {glyph ? (
              <>
                <g className="rest">{glyph.rest.map((s) => <path key={s} data-i={s} className="stroke" pathLength={1} d={glyph.strokes[s]} />)}</g>
                {glyph.parts.map((list, i) => (
                  <g key={i} className="part">{list.map((s) => <path key={s} data-i={s} className="stroke" pathLength={1} d={glyph.strokes[s]} />)}</g>
                ))}
                <g className="pen"><circle r="6.5" /><circle r="3" /></g>
              </>
            ) : (
              <text x="54.5" y="88" fontSize="92" textAnchor="middle" fill="currentColor" stroke="none">{lesson.kanji}</text>
            )}
          </svg>
        </div>
        {glyph && <p className="stroke-count"><b>1</b> / {glyph.strokes.length} kodu</p>}

        <div className="meaning">
          <div className="m-side">
            <p className="m-text m-item" style={fit(lesson.meaningTanglish, 44, 10, 3.9)}>{lesson.meaningTanglish}</p>
            <ul className="m-reading m-item" data-many={readings(lesson).length > 2 || undefined}>
              {readings(lesson).slice(0, 4).map((r) => (
                <li key={r}><span lang="ja">{r}</span> <small>{romaji(r)}</small></li>
              ))}
            </ul>
          </div>
          <div className="m-example m-item">
            <span lang="ja" className="word" style={{ fontSize: `${Math.min(10.5, 42 / lesson.exampleWord.length)}cqw` }}>{lesson.exampleWord}</span>
            <span className="how"><span lang="ja">{lesson.exampleReading}</span><br />{romaji(lesson.exampleReading)}</span>
          </div>
        </div>

        <div className="recall">{children}</div>
      </div>

      <div className="strip">
        <Caption name="hook" words={time.hook} lesson={lesson} />
        <Caption name="parts" lesson={lesson}>
          {splits ? `${parts.length} part irukku. Paaru!` : lesson.picture ? 'Idhu oru padam. Pirikka mudiyaadhu!' : noBreak('Pirikka mudiyaadhu. Kodu kodu-a paaru!')}
        </Caption>
        {/* Part-oda artham Japanese-la: naakku = 舌 (した shita) */}
        {parts.map((p, i) => ja[i] && (
          <Caption key={i} name={`ja-${i}`} lesson={lesson}>
            <b style={{ color: p.colour }}>{p.meaningTanglish}</b> = <b lang="ja">{ja[i].word}</b>
            <small><span lang="ja">{ja[i].kana}</span> {romaji(ja[i].kana)}{ja[i].story && ' · kadhai-kku vecha per'}</small>
          </Caption>
        ))}
        {pagesOf(lesson, time).map((page) => <Caption key={page.name} name={page.name} words={page.words} lesson={lesson} />)}
        <Caption name="combine" words={time.combine} lesson={lesson} after={splits && ja.every(Boolean) && (
          <small lang="ja">{ja.map((j, i) => <span key={i}>{i > 0 && ' + '}<b style={{ color: parts[i].colour }}>{j!.word}</b></span>)} → <b>{lesson.kanji}</b></small>
        )} />
        <Caption name="example" words={time.example} lesson={lesson} />
        <Caption name="quiz" words={time.quiz} lesson={lesson} />
      </div>
    </>
  )
})
