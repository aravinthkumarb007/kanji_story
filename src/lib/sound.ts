// Chinna chinna sounds. Audio file edhuvum illa, browser-ae uruvaakkum.
// Voice-a maraikkaama irukka satham kammi-ya dhaan irukkum.

export type Sound = 'pop' | 'whoosh' | 'boing' | 'correct' | 'wrong'

let on = false
let ctx: AudioContext | undefined

export function setSound(value: boolean) {
  on = value
  // Browser rule: user tap pannum bodhu dhaan audio aarambikka mudiyum.
  if (on) {
    ctx ??= new AudioContext()
    void ctx.resume()
  }
}

/** Oru beep: from Hz-la irundhu to Hz varaikkum. */
function tone(from: number, to: number, time: number, delay = 0, type: OscillatorType = 'sine') {
  if (!ctx) return
  const t = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + time)
  gain.gain.setValueAtTime(0.07, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + time)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + time)
}

/** Kaathu maadhiri satham. */
function noise(time: number) {
  if (!ctx) return
  const buffer = ctx.createBuffer(1, ctx.sampleRate * time, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / data.length)
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(500, ctx.currentTime)
  filter.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + time)
  const gain = ctx.createGain()
  gain.gain.value = 0.08
  src.connect(filter).connect(gain).connect(ctx.destination)
  src.start()
}

export function play(sound: Sound) {
  if (!on) return
  ctx ??= new AudioContext()
  void ctx.resume()
  if (sound === 'pop') tone(320, 760, 0.12)
  if (sound === 'boing') tone(180, 420, 0.25, 0, 'triangle')
  if (sound === 'whoosh') noise(0.35)
  if (sound === 'correct') [523, 659, 784].forEach((f, i) => tone(f, f, 0.2, i * 0.09, 'triangle'))
  if (sound === 'wrong') tone(240, 120, 0.35, 0, 'sawtooth')
}
