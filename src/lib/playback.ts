// Voice + animation = orae clock.
//
// Munnaadi animation thaniya, voice thaniya odunadhu. Adhaan sync ponadhu.
// Ippo: voice endha second-la irukko, animation-um adhe second-la irukkum. Voice nikkum-na animation-um nikkum
// (internet slow, speed maathuradhu, thaavuradhu, edhuvaa irundhaalum).
import type { Timing } from '../anim/timing'

// Orae audio element ella kanji-kum. iPhone-la oru thadava tap pannaa podhum.
const audio = typeof Audio === 'undefined' ? undefined : new Audio()
if (audio) audio.preload = 'auto'

interface Events {
  /** jumped = user thaavunaar. Appo naduvula irukkura sounds venaam. */
  onTime: (time: number, jumped: boolean) => void
  onState: (state: { playing: boolean; ended: boolean; blocked: boolean }) => void
}

export class Playback {
  time = 0
  playing = false
  blocked = false
  private speed = 1
  private last = 0
  private frame = 0
  private starting = false
  /** Voice file illana / odala-na: saadharana clock. */
  private silent: boolean

  constructor(private t: Timing, src: string, private on: Events) {
    this.silent = !t.hasVoice || !audio
    if (!this.silent) {
      audio!.pause()
      audio!.src = src
      audio!.addEventListener('error', this.noVoice)
    }
    document.addEventListener('visibilitychange', this.onHide)
  }

  destroy() {
    cancelAnimationFrame(this.frame)
    audio?.pause()
    audio?.removeEventListener('error', this.noVoice)
    document.removeEventListener('visibilitychange', this.onHide)
    this.playing = false
  }

  /** Voice off pannaalum audio odum, satham mattum varaadhu. Adhanaala marubadi on pannaa correct idathula irukkum. */
  setVoice(on: boolean) {
    if (audio) audio.muted = !on
  }
  setSpeed(speed: number) {
    this.speed = speed
    if (audio) audio.defaultPlaybackRate = audio.playbackRate = speed
  }

  play() {
    if (this.playing) return
    if (this.time >= this.t.total) this.seek(0)
    this.playing = true
    this.blocked = false
    this.last = performance.now()
    this.tell()
    this.frame = requestAnimationFrame(this.tick)
  }
  pause() {
    this.playing = false
    cancelAnimationFrame(this.frame)
    audio?.pause()
    this.tell()
  }
  seek(time: number) {
    this.time = Math.min(Math.max(0, time), this.t.total)
    audio?.pause()
    if (!this.silent) audio!.currentTime = this.time
    this.on.onTime(this.time, true)
    this.tell()
  }

  /** Ippo voice-um screen-um evlo second vithyaasam. Test panna. */
  drift() {
    return this.silent || audio!.paused ? 0 : audio!.currentTime - this.time
  }

  private tell() {
    this.on.onState({ playing: this.playing, ended: this.time >= this.t.total - 0.01, blocked: this.blocked })
  }
  private noVoice = () => { this.silent = true }
  private onHide = () => { if (document.hidden && this.playing) this.pause() }

  private tick = () => {
    if (!this.playing) return
    const now = performance.now()
    const passed = (Math.min(100, now - this.last) / 1000) * this.speed
    this.last = now

    // Inga dhaan sync: neram voice-la irundhu dhaan varudhu. Voice mudinja appuram mattum saadharana clock.
    if (this.silent || audio!.ended) this.time = Math.min(this.time + passed, this.t.total)
    else if (audio!.paused) this.startVoice()
    else this.time = Math.min(Math.max(this.time, audio!.currentTime), this.t.total)
    this.on.onTime(this.time, false)
    if (this.time >= this.t.total - 0.001) return this.pause()
    this.frame = requestAnimationFrame(this.tick)
  }

  private startVoice() {
    if (this.starting) return
    this.starting = true
    if (Math.abs(audio!.currentTime - this.time) > 0.03) audio!.currentTime = this.time
    audio!.playbackRate = this.speed
    audio!.play().then(
      () => { if (!this.playing) audio!.pause() },
      (error: DOMException) => {
        // Browser rule: user oru thadava tap pannanum. Voice illaama thaniya odaadhu, kaathirukkum.
        if (error.name === 'NotAllowedError') {
          this.blocked = true
          this.pause()
        } else if (error.name !== 'AbortError') this.silent = true
      },
    ).finally(() => { this.starting = false })
  }
}
