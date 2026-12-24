// Padangal pannura actions. Ovvonnum orae maadhiri function: timeline-la animation serkkum.
// Pudhu action venumna inga oru function serunga, lesson data-la adha per potu use pannunga.
//
// dur = andha line-a voice solli mudikkura neram. Ella action-um adhukkulla mudiyum, so voice-oda sernthu nadakkum.
import { play, type Sound } from '../lib/sound'

type TL = gsap.core.Timeline
interface Actor {
  tl: TL
  el: Element
  shadow: Element
  /** Aarambam (second), evlo neram. */
  at: number
  dur: number
}
type Action = (a: Actor) => void

const sound = ({ tl }: Actor, at: number, name: Sound) => tl.call(play, [name], at)

/** Tharai-la irundhu ezhumbi nikkum. Niraiya actions idha mudhal-la use pannum. Mudiyura neram-a thirumba tharum. */
function enter(a: Actor) {
  const { tl, el, shadow, at, dur } = a
  const time = Math.min(0.75, dur * 0.3)
  sound(a, at, 'pop')
  tl.fromTo(el, { autoAlpha: 0, scaleY: 0.6, scaleX: 0.85, yPercent: 0 }, { autoAlpha: 1, scaleY: 1, scaleX: 1, duration: time, ease: 'back.out(1.25)' }, at)
  tl.fromTo(shadow, { autoAlpha: 0, scaleX: 0.3 }, { autoAlpha: 1, scaleX: 1, duration: time, ease: 'power2.out' }, at)
  return at + time
}

/** Scene mudiyura varaikkum chinna moochu. */
function breathe({ tl, el, at, dur }: Actor, from: number) {
  const beats = Math.floor((at + dur - from) / 1.3)
  if (beats > 0) tl.to(el, { scaleY: 1.025, scaleX: 0.99, duration: 1.3, repeat: beats, yoyo: true, ease: 'sine.inOut' }, from)
}

/** Micham irukkura neram-la n thadava seiyum. */
function times(a: Actor, from: number, count: number, beat: number, run: (at: number, time: number) => void) {
  const step = Math.min(beat, (a.at + a.dur - from) / count)
  for (let i = 0; i < count; i++) run(from + i * step, step)
  return from + count * step
}

/** Velila irundhu vandhu serum. */
function travel(a: Actor, time: number, ease: string, steps: number, lean: number) {
  const { tl, el, shadow, at } = a
  tl.fromTo([el, shadow], { autoAlpha: 1, xPercent: -230 }, { autoAlpha: 1, xPercent: 0, duration: time, ease }, at)
  tl.fromTo(el, { yPercent: 0, rotation: lean - 3 }, { yPercent: -6, rotation: lean + 3, duration: time / steps, repeat: steps - 1, yoyo: true, ease: 'sine.inOut' }, at)
  tl.to(el, { rotation: 0, yPercent: 0, duration: 0.5, ease: 'sine.out' }, at + time)
  return at + time + 0.5
}

export const actions: Record<string, Action> = {
  still(a) { breathe(a, enter(a)) },
  pop(a) {
    const from = enter(a)
    a.tl.fromTo(a.el, { scale: 1 }, { scale: 1.07, duration: 0.35, repeat: 1, yoyo: true, ease: 'sine.inOut' }, from + 0.08)
    breathe(a, from + 0.8)
  },
  walk(a) { breathe(a, travel(a, Math.min(2.5, a.dur * 0.7), 'sine.out', 6, 0)) },
  run(a) {
    sound(a, a.at, 'whoosh')
    breathe(a, travel(a, Math.min(1.6, a.dur * 0.55), 'power1.out', 6, 7))
  },
  jump(a) {
    const { tl, el, shadow } = a
    times(a, enter(a) + 0.05, 2, 1.15, (t, s) => {
      sound(a, t + s * 0.16, 'boing')
      tl.to(el, { scaleY: 0.84, scaleX: 1.1, duration: s * 0.18, ease: 'power1.in' }, t)
        .to(el, { scaleY: 1.07, scaleX: 0.95, yPercent: -34, duration: s * 0.34, ease: 'power2.out' }, t + s * 0.18)
        .to(el, { scaleY: 1, scaleX: 1, yPercent: 0, duration: s * 0.32, ease: 'power2.in' }, t + s * 0.52)
      tl.to(shadow, { scaleX: 0.6, opacity: 0.4, duration: s * 0.34, repeat: 1, yoyo: true, ease: 'power2.out' }, t + s * 0.18)
    })
  },
  shake(a) {
    const from = enter(a)
    const beats = Math.max(4, Math.min(14, Math.floor((a.dur * 0.6) / 0.15)))
    a.tl.fromTo(a.el, { rotation: -4, xPercent: -1.5 }, { rotation: 4, xPercent: 1.5, duration: 0.15, repeat: beats - 1, yoyo: true, ease: 'sine.inOut' }, from + 0.05)
    a.tl.to(a.el, { rotation: 0, xPercent: 0, duration: 0.3 }, from + 0.05 + beats * 0.15)
  },
  wave(a) {
    times(a, enter(a), 3, 0.85, (t, s) => a.tl.to(a.el, { rotation: 9, skewX: 5, duration: s / 2, repeat: 1, yoyo: true, ease: 'sine.inOut' }, t))
  },
  dance(a) {
    const { tl, el } = a
    const end = times(a, enter(a), 4, 0.6, (t, s) => {
      const side = Math.round((t - a.at) / s) % 2 ? 1 : -1
      tl.to(el, { xPercent: 11 * side, rotation: 8 * side, duration: s, ease: 'sine.inOut' }, t)
      tl.to(el, { yPercent: -9, duration: s / 2, repeat: 1, yoyo: true, ease: 'sine.out' }, t)
    })
    tl.to(el, { xPercent: 0, rotation: 0, duration: 0.4 }, end)
  },
  spin(a) {
    const from = enter(a)
    sound(a, from, 'whoosh')
    a.tl.fromTo(a.el, { rotation: 0, transformOrigin: '50% 50%' }, { rotation: 360, duration: Math.min(2, a.dur * 0.65), ease: 'sine.inOut' }, from + 0.05)
  },
  grow(a) {
    const { tl, el, shadow, at, dur } = a
    sound(a, at, 'whoosh')
    tl.fromTo([el, shadow], { autoAlpha: 0, scale: 0.25 }, { autoAlpha: 1, scale: 0.55, duration: 0.45, ease: 'sine.out' }, at)
    tl.to([el, shadow], { scale: 1.14, duration: Math.min(1.7, dur * 0.55), ease: 'sine.inOut' }, at + 0.45)
  },
  shrink(a) {
    const from = enter(a)
    sound(a, from + 0.2, 'boing')
    a.tl.to([a.el, a.shadow], { scale: 0.46, duration: Math.min(1.4, a.dur * 0.5), ease: 'sine.inOut' }, from + 0.2)
  },
  fall(a) {
    const { tl, el, shadow, at, dur } = a
    const time = Math.min(0.85, dur * 0.35)
    tl.fromTo(shadow, { autoAlpha: 0, scaleX: 0.2 }, { autoAlpha: 1, scaleX: 1, duration: time, ease: 'power2.in' }, at)
    tl.fromTo(el, { autoAlpha: 1, yPercent: -210, rotation: -8 }, { autoAlpha: 1, yPercent: 0, rotation: 0, duration: time, ease: 'power2.in' }, at)
    sound(a, at + time, 'boing')
    tl.to(el, { scaleY: 0.78, scaleX: 1.14, duration: 0.14, ease: 'power1.out' }, at + time)
    tl.to(el, { scaleY: 1, scaleX: 1, duration: 0.6, ease: 'back.out(1.6)' }, at + time + 0.14)
  },
  rise(a) {
    const { tl, el, shadow, at, dur } = a
    sound(a, at, 'whoosh')
    tl.fromTo(shadow, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, at)
    tl.fromTo(el, { autoAlpha: 0, yPercent: 70 }, { autoAlpha: 1, yPercent: 0, duration: Math.min(1.6, dur * 0.6), ease: 'power2.out' }, at)
    breathe(a, at + Math.min(1.6, dur * 0.6))
  },
  drop(a) {
    const from = enter(a)
    sound(a, from + 0.25, 'whoosh')
    a.tl.to(a.el, { yPercent: 34, scale: 0.86, duration: Math.min(1.3, a.dur * 0.5), ease: 'sine.inOut' }, from + 0.25)
  },
  hide(a) {
    const from = enter(a) + a.dur * 0.22
    sound(a, from, 'whoosh')
    a.tl.to(a.el, { yPercent: 30, scale: 0.2, autoAlpha: 0, duration: Math.min(0.9, a.dur * 0.4), ease: 'sine.in' }, from)
    a.tl.to(a.shadow, { autoAlpha: 0, scaleX: 0.2, duration: Math.min(0.9, a.dur * 0.4) }, from)
  },
  fly(a) {
    const { tl, el, shadow, at, dur } = a
    const time = Math.min(2.6, dur * 0.75)
    sound(a, at, 'whoosh')
    tl.fromTo(shadow, { autoAlpha: 0, scaleX: 0.3 }, { autoAlpha: 1, scaleX: 1, duration: time, ease: 'power2.in' }, at)
    tl.fromTo(el, { autoAlpha: 1, xPercent: -230, rotation: -10 }, { autoAlpha: 1, xPercent: 0, rotation: 0, duration: time, ease: 'power2.out' }, at)
    tl.fromTo(el, { yPercent: -60 }, { yPercent: -26, duration: time * 0.4, ease: 'sine.inOut' }, at)
      .to(el, { yPercent: -44, duration: time * 0.25, ease: 'sine.inOut' }, at + time * 0.4)
      .to(el, { yPercent: 0, duration: time * 0.35, ease: 'sine.inOut' }, at + time * 0.65)
    breathe(a, at + time)
  },
  hit(a) {
    const { tl, el } = a
    times(a, enter(a) + 0.05, 2, 1.2, (t, s) => {
      tl.to(el, { rotation: -20, xPercent: -10, duration: s * 0.4, ease: 'power1.out' }, t)
      tl.to(el, { rotation: 16, xPercent: 13, duration: s * 0.16, ease: 'power3.in' }, t + s * 0.4)
      sound(a, t + s * 0.55, 'boing')
      tl.to(el, { rotation: 0, xPercent: 0, duration: s * 0.4, ease: 'back.out(2)' }, t + s * 0.58)
    })
  },
  push(a) {
    const from = enter(a)
    a.tl.to(a.el, { rotation: 8, duration: 0.5, ease: 'sine.inOut' }, from).to([a.el, a.shadow], { xPercent: 22, duration: Math.min(1.9, a.dur * 0.6), ease: 'sine.inOut' }, from + 0.1)
  },
  pull(a) {
    const from = enter(a)
    a.tl.to(a.el, { rotation: -10, duration: 0.5, ease: 'sine.inOut' }, from).to([a.el, a.shadow], { xPercent: -20, duration: Math.min(1.9, a.dur * 0.6), ease: 'sine.inOut' }, from + 0.1)
  },
  eat(a) {
    times(a, enter(a) + 0.05, 3, 0.65, (t, s) => {
      sound(a, t, 'pop')
      a.tl.to(a.el, { scaleY: 0.91, scaleX: 1.05, duration: s / 2, repeat: 1, yoyo: true, ease: 'sine.inOut' }, t)
    })
  },
  sleep(a) {
    const from = enter(a) + a.dur * 0.12
    a.tl.to(a.el, { rotation: -78, yPercent: -14, transformOrigin: '50% 80%', duration: 1, ease: 'sine.inOut' }, from)
    a.tl.to(a.shadow, { scaleX: 1.5, duration: 0.5 }, from)
  },
  faint(a) {
    const from = enter(a)
    a.tl.to(a.el, { rotation: -7, duration: 0.25, repeat: 1, yoyo: true }, from + 0.05)
    a.tl.to(a.el, { rotation: 84, yPercent: -14, transformOrigin: '50% 80%', duration: 0.9, ease: 'power2.in' }, from + 0.55)
    a.tl.to(a.shadow, { scaleX: 1.5, duration: 0.9 }, from + 0.55)
    sound(a, from + 1.4, 'boing')
  },
  blink(a) {
    const from = enter(a)
    a.tl.to(a.el, { opacity: 0.35, duration: 0.3, repeat: 3, yoyo: true, ease: 'sine.inOut' }, from + 0.1)
    breathe(a, from + 1.35)
  },
}

/** "kutti:run+tree" -> [{prop:'kutti', action:'run'}, {prop:'tree', action:'still'}] */
export const parseAct = (act: string) =>
  act.split('+').map((item) => {
    const [prop, action = 'still'] = item.trim().split(':')
    return { prop, action }
  })
