// Japan-la teacher correct-a irundhaa sivappu mai-la vattam poduvaanga (maru).
// Ellaam correct-na kanji-a suthi poo (hanamaru). Adhe dhaan inga "mudinjidhu"-kum, quiz-kum.
export const Maru = () => (
  <svg className="maru" viewBox="0 0 100 100" aria-hidden="true">
    <path pathLength={1} d="M58 7C26 3 6 26 8 53c2 26 24 42 47 39 26-3 40-26 37-48C89 21 70 6 46 11" />
  </svg>
)

const petals = Array.from({ length: 9 }, (_, i) => {
  const point = (a: number, r: number) => `${(100 + Math.cos(a) * r).toFixed(1)} ${(100 + Math.sin(a) * r).toFixed(1)}`
  const a = (i / 9) * Math.PI * 2 - 1.9
  const b = ((i + 1) / 9) * Math.PI * 2 - 1.9
  return `${i ? '' : `M${point(a, 62)}`}C${point(a - 0.02, 98)} ${point(b + 0.02, 98)} ${point(b, 62)}`
}).join('')

export const Hanamaru = () => (
  <svg className="maru hanamaru" viewBox="0 0 200 200" aria-hidden="true">
    <path pathLength={1} d="M112 39C76 32 40 60 39 99c-1 36 27 62 62 62 34 0 60-28 60-62 0-33-26-59-62-59" />
    <path pathLength={1} d={petals} />
  </svg>
)
