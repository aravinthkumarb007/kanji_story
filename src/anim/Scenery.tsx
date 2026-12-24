// Kamishibai card-oda pinnaadi irukkura kaatchi: vaanam, sooriyan, malai, kasumi (Japanese mist).
const looks = [
  { sky: ['#CFE1F7', '#F2F8FF'], sun: '#F6CB72', far: '#BDD2EC', near: '#9DBBE0', ground: '#7F9FCE' }, // kaalai
  { sky: ['#CDE9DC', '#F3FBF6'], sun: '#FBE7A6', far: '#B2D8C5', near: '#8CC0A7', ground: '#69A488' }, // madhiyam
  { sky: ['#FAD9C4', '#FFF4E8'], sun: '#E0432F', far: '#F2C5A5', near: '#E3A47E', ground: '#C98660' }, // saayangaalam
  { sky: ['#E9DFCB', '#F7F1E4'], sun: '#F6EBD2', far: '#D8CBB0', near: '#C4B492', ground: '#A89775' }, // munnaadi nadandhadhu
]
const shapes = [
  { sun: [74, 24], far: 'M-20 66L18 36Q24 31 30 36L64 62Q80 50 120 60V95H-20Z', near: 'M-20 72Q14 58 46 69T120 64V95H-20Z' },
  { sun: [24, 27], far: 'M-20 62Q6 44 34 58Q58 32 70 32Q82 32 120 64V95H-20Z', near: 'M-20 66Q20 74 52 66T120 72V95H-20Z' },
  { sun: [62, 21], far: 'M-20 60Q12 40 40 56T84 50T120 58V95H-20Z', near: 'M-20 74Q30 56 66 70T120 66V95H-20Z' },
]

export function Scenery({ look, shape }: { look: number; shape: number }) {
  const c = looks[look]
  const s = shapes[shape]
  return (
    <svg className="scenery" viewBox="0 0 100 92" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${look}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.sky[0]} />
          <stop offset=".75" stopColor={c.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="100" height="92" fill={`url(#sky-${look})`} />
      <circle cx={s.sun[0]} cy={s.sun[1] + 9} r="11" fill={c.sun} />
      <path className="far" d={s.far} fill={c.far} />
      <g className="mist" fill="#fff" opacity=".72">
        <rect x="8" y="44" width="34" height="3.6" rx="1.8" />
        <rect x="20" y="49" width="22" height="2.6" rx="1.3" />
        <rect x="62" y="38" width="30" height="3.2" rx="1.6" />
      </g>
      <path className="near" d={s.near} fill={c.near} />
      <path d="M-10 80Q50 74 110 80V95H-10Z" fill={c.ground} />
    </svg>
  )
}
