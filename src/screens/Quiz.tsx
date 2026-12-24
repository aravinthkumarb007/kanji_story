// Moonu kelvi. Oru thadava dhaan select panna mudiyum. Correct / thappu + kaaranam kaatum.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import { Hanamaru, Maru } from '../components/Maru'
import { lessons } from '../data'
import { makeQuiz } from '../lib/quiz'
import { play } from '../lib/sound'
import type { Lesson } from '../types'

interface Props {
  lesson: Lesson
  /** Kanji SVG. Number kudutha andha part mattum colour-la varum. */
  glyph: (part?: number) => ReactNode
  learned: boolean
  onLearned: () => void
  onReplay: () => void
  onClose: () => void
  onNext: () => void
}

export function Quiz({ lesson, glyph, learned, onLearned, onReplay, onClose, onNext }: Props) {
  const [questions, setQuestions] = useState(() => makeQuiz(lesson, lessons))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number>()
  const [score, setScore] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const finished = index === questions.length

  useEffect(() => box.current?.focus(), [index])

  const choose = (i: number) => {
    if (picked !== undefined) return // Oru chance dhaan!
    setPicked(i)
    const right = questions[index].options[i].right
    play(right ? 'correct' : 'wrong')
    if (right) setScore(score + 1)
  }
  const next = () => {
    setPicked(undefined)
    setIndex(index + 1)
  }
  const again = () => {
    setQuestions(makeQuiz(lesson, lessons))
    setPicked(undefined)
    setScore(0)
    setIndex(0)
  }

  if (finished) {
    const all = score === questions.length
    return (
      <main className="quiz end" ref={box} tabIndex={-1}>
        <button className="icon-btn" onClick={onClose} aria-label="Moodu"><Icon name="close" /></button>
        <div className="quiz-kanji">{glyph()}{all && <Hanamaru />}</div>
        <h1>{questions.length}-la {score} correct!</h1>
        <p>{all ? 'Sema! Indha kanji un kitta maattikichu.' : 'Paravaalla. Kadhai-a innoru thadava paaru.'}</p>
        <div className="stack">
          {!learned && <button className="btn primary big" onClick={onLearned}>Mudinjidhu nu mark pannu</button>}
          {learned && <p className="marked"><Icon name="check" /> Mudinjidhu!</p>}
          <button className={`btn big ${learned ? 'primary' : ''}`} onClick={onNext}>Adutha kanji <Icon name="next" /></button>
          <div className="pair">
            <button className="btn quiet" onClick={onReplay}>Kadhai paaru</button>
            <button className="btn quiet" onClick={again}>Quiz marubadi</button>
          </div>
        </div>
      </main>
    )
  }

  const q = questions[index]
  const choice = picked === undefined ? undefined : q.options[picked]
  return (
    <main className="quiz" ref={box} tabIndex={-1}>
      <div className="quiz-top">
        <button className="icon-btn" onClick={onClose} aria-label="Moodu"><Icon name="close" /></button>
        <div className="quiz-steps" aria-hidden="true">{questions.map((_, i) => <i key={i} data-on={i <= index || undefined} />)}</div>
        <span>Kelvi {index + 1} / {questions.length}</span>
      </div>
      {q.show && (
        q.show.highlightPart !== undefined
          ? <div className="quiz-kanji">{glyph(q.show.highlightPart)}</div>
          : <p className="quiz-word" lang="ja">{q.show.text}</p>
      )}
      <h1>{q.ask}</h1>
      <ul className="options">
        {q.options.map((o, i) => {
          const state = choice && (o.right ? 'right' : i === picked ? 'wrong' : 'dim')
          return (
            <li key={o.text}>
              <button className={`option ${state ?? ''}`} aria-disabled={picked !== undefined} onClick={() => choose(i)}>
                <span lang={o.jp ? 'ja' : undefined}>{o.text}</span>
                {o.sub && <small>{o.sub}</small>}
                {state === 'right' && <Maru />}
              </button>
            </li>
          )
        })}
      </ul>
      <div className="verdict-space" aria-live="polite">
        {choice && (
          <div className={`verdict ${choice.right ? 'good' : 'bad'}`}>
            <div><strong>{choice.right ? 'Correct!' : 'Thappu!'}</strong> {choice.reason}</div>
            <button className="btn primary" onClick={next}>{index + 1 < questions.length ? 'Adutha kelvi' : 'Mudivu paaru'}</button>
          </div>
        )}
      </div>
    </main>
  )
}
