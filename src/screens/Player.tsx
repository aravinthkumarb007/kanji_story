// Oru kanji-oda paadam: animation + controls + script + quiz.
import gsap from 'gsap'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { KanjiGlyph, noBreak, Stage } from '../anim/Stage'
import { buildTimeline } from '../anim/timeline'
import { partFinder, sceneNames, timing } from '../anim/timing'
import { Icon } from '../components/Icon'
import { SoFar } from '../components/SoFar'
import { chapterAt, chapters, cueOf, glyphOf, jaOf, levelOf } from '../data'
import { Playback } from '../lib/playback'
import { romaji } from '../lib/romaji'
import { setSound } from '../lib/sound'
import type { Saved } from '../lib/storage'
import type { Lesson } from '../types'
import { Quiz } from './Quiz'

const speeds = [0.75, 1, 1.25]
const audioFile = (no: number) => `${import.meta.env.BASE_URL}audio/${String(no).padStart(3, '0')}.mp3`

/** Kadhai line-la part-oda artham vandhaa, andha part colour-la kaatum. */
function colourWords(line: string, lesson: Lesson): ReactNode[] {
  const find = partFinder(lesson)
  return line.split(/([A-Za-z]+)/).map((bit, i) => {
    const part = find(bit)
    return part === undefined ? noBreak(bit) : <b key={i} style={{ color: lesson.parts[part].colour }}>{bit}</b>
  })
}

interface Props {
  lesson: Lesson
  saved: Saved
  update: (change: Partial<Saved>) => void
  toggleLearned: (kanji: string) => void
  onClose: () => void
  onNext: () => void
}

export function Player({ lesson, saved, update, toggleLearned, onClose, onNext }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const bars = useRef<HTMLDivElement>(null)
  const playback = useRef<Playback>(null)
  const [{ playing, ended, blocked }, setState] = useState({ playing: false, ended: false, blocked: false })
  const [scene, setScene] = useState(0)
  const [row, setRow] = useState(0)
  const [answer, setAnswer] = useState(false)
  const [quiz, setQuiz] = useState(false)

  const glyph = glyphOf(lesson.kanji)
  const time = useMemo(() => timing(lesson, cueOf(lesson.no)), [lesson])
  const learned = saved.learned.includes(lesson.kanji)

  /** Pakkathula irukkura script. Tap pannaa andha idathukku pogum. */
  const script = useMemo(() => [
    { at: 0, label: 'Kelvi', text: 'Indha kanji epdi nyabagam vechukuradhu?' as ReactNode },
    {
      at: time.starts[1],
      label: 'Parts',
      text: jaOf(lesson).map((ja, i) => (
        <span key={i} className="part-ja">
          <b style={{ color: lesson.parts[i].colour }}>{lesson.parts[i].meaningTanglish}</b>
          {ja && <> = <b lang="ja">{ja.word}</b> <small>{romaji(ja.kana)}</small></>}
        </span>
      )),
    },
    ...(time.before ? [{ at: time.before.start, label: 'Munnaadi', text: noBreak(lesson.before!.line) as ReactNode }] : []),
    ...time.lines.map((l, i) => ({ at: l.start, label: i ? '' : 'Kadhai', text: colourWords(lesson.storyTanglish[i], lesson) as ReactNode })),
    { at: time.starts[3], label: 'Artham', text: <b>{lesson.meaningTanglish}</b> },
    { at: time.starts[5], label: 'Nyabagam', text: noBreak(lesson.quizQuestion) },
  ], [lesson, time])

  useLayoutEffect(() => {
    const root = stage.current!
    let line: gsap.core.Timeline
    const ctx = gsap.context(() => { line = buildTimeline(root, lesson, time) }, root)
    const player = new Playback(time, audioFile(lesson.no), {
      onTime(now, jumped) {
        line.time(now, jumped)
        ;[...bars.current!.children].forEach((bar, i) => {
          const done = Math.min(1, Math.max(0, (now - time.starts[i]) / time.scenes[i]))
          ;(bar.querySelector('i') as HTMLElement).style.setProperty('--done', String(done))
        })
        setScene(time.starts.findLastIndex((s) => now >= s - 0.01))
        setRow(script.findLastIndex((r) => now >= r.at - 0.01))
      },
      onState: setState,
    })
    playback.current = player
    if (import.meta.env.DEV) Object.assign(window, { playback: player })
    player.setSpeed(saved.speed)
    player.setVoice(saved.voice)
    player.play()
    return () => { player.destroy(); ctx.revert() }
    // speed, voice keezha irukkura effect paathukkum
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson, time, script])

  useEffect(() => playback.current?.setSpeed(saved.speed), [saved.speed])
  useEffect(() => playback.current?.setVoice(saved.voice), [saved.voice])

  const seek = (at: number) => {
    setAnswer(false)
    playback.current?.seek(at)
    playback.current?.play()
  }
  const toggle = () => (playing ? playback.current?.pause() : playback.current?.play())
  const step = (by: number) => seek(time.starts[Math.min(5, Math.max(0, scene + by))])

  // Keyboard: space = play/pause, arrow = scene, Esc = moodu
  useEffect(() => {
    if (quiz) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        toggle()
      }
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const startQuiz = () => {
    playback.current?.pause()
    setQuiz(true)
    window.scrollTo(0, 0)
  }

  const playLabel = playing ? 'Nippaatu' : 'Play pannu'
  return (
    <>
      <main className="player" hidden={quiz}>
        <header className="p-top">
          <button className="icon-btn" onClick={onClose} aria-label="Moodu"><Icon name="back" /></button>
          <p><b lang="ja">{lesson.kanji}</b> <span>{lesson.no} / 320, {levelOf(lesson.no)}</span></p>
          <button className="icon-btn" aria-pressed={saved.voice} aria-label={saved.voice ? 'Voice off pannu' : 'Voice on pannu'} title="Voice" onClick={() => update({ voice: !saved.voice })}>
            <Icon name={saved.voice ? 'voiceOn' : 'voiceOff'} />
          </button>
          <button className="icon-btn" aria-pressed={saved.sound} aria-label={saved.sound ? 'Sound effects off pannu' : 'Sound effects on pannu'} title="Sound effects" onClick={() => { setSound(!saved.sound); update({ sound: !saved.sound }) }}>
            <Icon name={saved.sound ? 'soundOn' : 'soundOff'} />
          </button>
        </header>

        <section className="theatre" aria-label="Paadam">
          <div className="stage" ref={stage} onClick={toggle}>
            <Stage lesson={lesson} glyph={glyph} time={time}>
              {answer ? (
                <>
                  <div className="answer" role="status">
                    <strong>{lesson.quizAnswer}</strong>
                    <span><span lang="ja">{lesson.exampleWord}</span> ({romaji(lesson.exampleReading)}) = {lesson.exampleMeaningTanglish}</span>
                  </div>
                  <button className="btn primary" onClick={(e) => { e.stopPropagation(); startQuiz() }}>Quiz aadalaam <Icon name="next" /></button>
                </>
              ) : (
                <button className="btn primary" onClick={(e) => { e.stopPropagation(); setAnswer(true) }}>Badhil kaattu</button>
              )}
            </Stage>
            {blocked && (
              <div className="tap">
                <button onClick={(e) => { e.stopPropagation(); playback.current?.play() }}><i><Icon name="play" /></i>Kadhai aarambi</button>
              </div>
            )}
          </div>

          <div className="bars" ref={bars}>
            {sceneNames.map((name, i) => (
              <button key={name} style={{ flexGrow: time.scenes[i] + 2 }} onClick={() => seek(time.starts[i])} aria-label={`${name} scene-ku po`} aria-current={scene === i || undefined}>
                <i /><span>{name}</span>
              </button>
            ))}
          </div>
          <div className="controls">
            <button className="icon-btn" onClick={() => seek(0)} aria-label="Marubadiyum mudhal-la irundhu" title="Mudhal-la irundhu"><Icon name="replay" /></button>
            <button className="icon-btn" onClick={() => step(-1)} aria-label="Munnaadi scene"><Icon name="prevScene" /></button>
            <button className="icon-btn play" onClick={toggle} aria-label={playLabel}><Icon name={playing ? 'pause' : ended ? 'replay' : 'play'} /></button>
            <button className="icon-btn" onClick={() => step(1)} aria-label="Adutha scene"><Icon name="nextScene" /></button>
            <button className="icon-btn speed" aria-label={`Speed ${saved.speed}x. Maatha tap pannu`} title="Speed" onClick={() => update({ speed: speeds[(speeds.indexOf(saved.speed) + 1) % speeds.length] })}>{saved.speed}x</button>
          </div>
        </section>

        <aside className="script">
          <p className="chapter"><small>Paguthi {chapterAt(lesson.no) + 1}</small> {chapters[chapterAt(lesson.no)].title}</p>
          <ol>
            {script.map((r, i) => (
              <li key={i}>
                <button aria-current={row === i || undefined} onClick={() => seek(r.at)}>
                  <small>{r.label}</small>
                  <span>{r.text}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="script-actions">
            <button className="btn primary" onClick={startQuiz}>Quiz aadalaam</button>
            <button className="btn" aria-pressed={learned} onClick={() => toggleLearned(lesson.kanji)}>
              {learned && <Icon name="check" />}
              Mudinjidhu
            </button>
          </div>
          <SoFar no={lesson.no} />
        </aside>
      </main>

      {quiz && (
        <Quiz
          lesson={lesson}
          glyph={(part) => <KanjiGlyph lesson={lesson} glyph={glyph} only={part} />}
          learned={learned}
          onLearned={() => toggleLearned(lesson.kanji)}
          onReplay={() => { setQuiz(false); seek(0) }}
          onClose={onClose}
          onNext={onNext}
        />
      )}
    </>
  )
}
