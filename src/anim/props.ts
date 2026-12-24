// Cartoon padangal. Ellaam simple SVG shapes, 100 x 100 kattathukkulla.
// Pudhu padam venumna: keezha irukkura list-la oru line serunga. Avlo dhaan.
// Indha file-la irukkura text mattum dhaan HTML-a pogudhu, so safe.

const INK = '#232B4A'
const RED = '#E25440'
const YEL = '#F5C04E'
const BLU = '#4577D9'
const SKY = '#C4DDF5'
const GRN = '#4FA27A'
const BRN = '#96674A'
const SKIN = '#C98D66'
const WHT = '#FFFFFF'
const PINK = '#E88BA3'
const GRY = '#B4BDCE'

// Chinna helpers
const c = (x: number, y: number, r: number, f = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`
const o = (x: number, y: number, rx: number, ry: number, f = 'none') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`
const r = (x: number, y: number, w: number, h: number, rx: number, f = 'none') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`
const p = (d: string, f = 'none') => `<path d="${d}" fill="${f}"/>`
const dot = (x: number, y: number, s = 3) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${INK}" stroke="none"/>`
/** Kai, kaal maadhiri: ulla colour, velila ink. */
const limb = (d: string, f = SKIN) => `<path d="${d}" stroke-width="10.4"/><path d="${d}" stroke="${f}" stroke-width="5.8"/>`
const text = (t: string, x: number, y: number, size: number, f = INK) =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${f}" stroke="none" font-weight="800">${t}</text>`

type Mood = 'normal' | 'happy' | 'sad' | 'shock' | 'sleepy' | 'angry'

const faces: Record<Mood, string> = {
  normal: dot(42, 34) + dot(58, 34) + p('M43 43q7 6 14 0'),
  happy: p('M38 35q4 -6 8 0M54 35q4 -6 8 0') + p('M41 41h18q-2 11 -9 11t-9 -11z', RED),
  sad: dot(42, 35) + dot(58, 35) + p('M43 48q7 -7 14 0') + p('M62 39q5 7 0 8t0 -8z', SKY),
  shock: c(41, 33, 6, WHT) + c(59, 33, 6, WHT) + dot(41, 33, 2) + dot(59, 33, 2) + o(50, 47, 4, 5, INK),
  sleepy: p('M37 36q4 4 9 0M54 36q4 4 9 0') + o(50, 46, 3, 2.5, INK),
  angry: p('M36 28l10 4M64 28l-10 4') + dot(42, 36) + dot(58, 36) + p('M43 48q7 -6 14 0'),
}

/** Ella manushangalum indha oru function-la irundhu dhaan varaanga. */
function person(shirt: string, mood: Mood = 'normal', hair = '', opts: { legs?: string; front?: string } = {}) {
  return (
    limb('M43 82v10', opts.legs ?? '#3D4C86') +
    limb('M57 82v10', opts.legs ?? '#3D4C86') +
    limb('M37 66l-13 9') +
    limb('M63 66l13 9') +
    p('M36 60h28l4 24h-36z', shirt) +
    c(50, 36, 22, SKIN) +
    hair +
    faces[mood] +
    (opts.front ?? '')
  )
}
const tuft = p('M29 32q-1 -20 21 -20q22 0 21 20q-6 -10 -16 -10q-3 -4 -5 0q-13 0 -21 10zM47 13q2 -9 9 -9q-4 5 -3 9z', INK)
const kutti = (m: Mood) => person(YEL, m, tuft)
const longHair = p('M28 36q-2 -26 22 -26t22 26l2 18q-7 0 -8 -8q2 -16 -8 -21q-12 8 -24 6q0 10 -1 16q-2 7 -8 7z', INK)

const shortHair = p('M28 34q-1 -23 22 -23t22 23q-5 -10 -13 -12q-9 5 -20 2q-7 3 -11 10z', INK)
const bun = (f: string) => c(50, 9, 7, f) + p('M28 36q-1 -24 22 -24t22 24q-6 -14 -22 -14t-22 14z', f)
const thathaHair = p('M29 30q-6 4 -3 12M71 30q6 4 3 12') + p('M34 44q16 6 32 0q-2 20 -16 20t-16 -20z', WHT) + c(42, 34, 7) + c(58, 34, 7)
const flower = (f: string) => p('M50 56v36') + p('M50 78q18 -14 24 -2q-12 12 -24 2z', GRN) + [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a} 50 38)">${o(50, 20, 11, 15, f)}</g>`).join('') + c(50, 38, 11, YEL)

const house = p('M20 48h60v40h-60z', '#FFE3A6') + p('M10 50l40 -34l40 34z', RED) + r(42, 62, 16, 26, 2, BRN)
const treeTop = c(50, 34, 24, GRN) + c(30, 46, 14, GRN) + c(70, 46, 14, GRN) + `<path d="M34 40q16 14 32 0" stroke="none" fill="${GRN}"/>`
const tree = p('M44 56h12l3 36h-18z', BRN) + treeTop
const sword = p('M46 62v-46l4 -8l4 8v46z', '#DDE6F5') + r(34, 62, 32, 7, 3, YEL) + r(45, 69, 10, 20, 3, BRN)
const gateBody = r(10, 20, 80, 10, 3, RED) + r(16, 30, 10, 58, 2, RED) + r(74, 30, 10, 58, 2, RED)
const coin = c(50, 50, 32, YEL) + c(50, 50, 23, '#FADC8A') + text('円', 50, 60, 28)
const phone = r(30, 10, 40, 80, 8, INK) + r(35, 19, 30, 58, 2, SKY) + c(50, 84, 2.5, WHT)
const bubble = p('M14 18h72q6 0 6 6v36q0 6 -6 6h-40l-16 18v-18h-16q-6 0 -6 -6v-36q0 -6 6 -6z', WHT)
const cup = p('M24 34h44l-5 48h-34z', WHT) + p('M67 44q18 0 14 14q-3 10 -17 9')
const arrow = (turn: number) => `<g transform="rotate(${turn} 50 50)">${p('M50 10l30 34h-18v44h-24v-44h-18z', RED)}</g>`
const crowdOne = (x: number, y: number, f: string, h: string) =>
  p(`M${x - 13} ${y + 40}v-14q0 -10 13 -10t13 10v14z`, f) + c(x, y, 13, SKIN) + p(`M${x - 13} ${y}q0 -15 13 -15t13 15q-12 -8 -26 0z`, h) + dot(x - 5, y + 2, 2) + dot(x + 5, y + 2, 2)

const shapes: Record<string, string> = {
  // ---- Manushanga ----
  kutti: kutti('normal'),
  happy: kutti('happy'),
  sad: kutti('sad'),
  shock: kutti('shock'),
  sleepy: kutti('sleepy'),
  angry: kutti('angry'),
  ponnu: person(PINK, 'normal', longHair + c(70, 18, 5, YEL), { legs: SKIN }),
  amma: person('#2F8F75', 'happy', longHair, { front: dot(50, 24, 2.5) + p('M37 61l26 24', 'none') }),
  appa: person(BLU, 'normal', p('M28 32q0 -20 22 -20t22 20q-10 -8 -22 -8t-22 8z', INK) + p('M40 43q10 -7 20 0q-10 3 -20 0z', INK)),
  thatha: person(WHT, 'happy', thathaHair, { legs: WHT }),
  teacher: person('#6E62B8', 'happy', longHair + c(42, 35, 7) + c(58, 35, 7)),
  doctor: person(WHT, 'happy', tuft, { front: p('M42 60q0 14 8 14t8 -14') + c(50, 76, 3.5, GRY) }),
  worker: person('#EE9550', 'happy', p('M27 28q2 -20 23 -20t23 20z', YEL) + p('M22 28h56')),
  king: person('#8A5AA8', 'happy', p('M30 20v-16l10 8l10 -10l10 10l10 -8v16z', YEL)),
  baby: p('M26 60q24 -14 48 0l-5 26q-19 10 -38 0z', '#FFB9D2') + c(50, 38, 24, SKIN) + p('M50 14q8 -6 2 -10') + faces.happy,
  crowd: crowdOne(24, 40, RED, INK) + crowdOne(76, 40, GRN, BRN) + crowdOne(50, 48, YEL, INK),
  sick: person(GRN, 'sad', tuft, { front: p('M58 46l18 -8', RED) + c(77, 37, 3, RED) }),

  // Kadhai-la thirumba thirumba vara aalunga. Ovvorutharukkum eppavum orae uruvam (src/data/story.json paarunga).
  // Meena = ponnu, mhappy, mshock. Bablu = thief. Thatha = thatha, tsick.
  mhappy: person(PINK, 'happy', longHair + c(70, 18, 5, YEL), { legs: SKIN }),
  mshock: person(PINK, 'shock', longHair + c(70, 18, 5, YEL), { legs: SKIN }),
  mappa: person('#7C9A4B', 'happy', shortHair + p('M41 43q9 -6 18 0q-9 3 -18 0z', INK)),
  mamma: person('#D98A3D', 'happy', longHair, { front: p('M40 62h20v20h-20z', WHT) }),
  anna: person('#3E8E9B', 'happy', shortHair),
  akka: person('#C7683C', 'happy', longHair + p('M30 22q20 -14 40 0', 'none')),
  paatti: person('#8A5AA8', 'happy', bun(GRY), { front: p('M37 61l26 24', 'none') }),
  tsick: person(WHT, 'sad', thathaHair, { legs: WHT }),
  thief: person('#39415F', 'normal', p('M28 32q0 -20 22 -20t22 20z', '#39415F') + p('M28 30h44v9h-44z', INK) + c(42, 34, 6, WHT) + c(58, 34, 6, WHT), { front: p('M37 68h26M37 76h26', 'none') }),
  boss: person('#5B2F4B', 'angry', shortHair + p('M36 44q7 -6 14 0q7 -6 14 0q-7 4 -14 1q-7 3 -14 -1z', INK), { front: p('M50 60l-5 6l5 14l5 -14z', RED) }),
  hana: person('#8FB8E8', 'happy', bun(INK), { front: p('M36 60h28l8 32h-44z', '#8FB8E8') + p('M36 72h28', RED) }),
  officer: person('#6B5138', 'normal', p('M30 20h40v-12h-40zM24 22h52', '#6B5138') + c(58, 34, 7), { front: p('M44 62l6 6l6 -6', YEL) }),
  police: person('#2B3F7A', 'happy', p('M27 26q4 -16 23 -16t23 16z', '#2B3F7A') + p('M24 27h52') + c(50, 18, 3.5, YEL)),
  veeran: person(GRY, 'normal', p('M27 36q-2 -26 23 -26t23 26q-8 -10 -23 -10t-23 10z', GRY) + p('M50 10v-8q10 0 12 6', RED)),
  periyavar: person('#A98F5F', 'happy', p('M29 30q-6 4 -3 12M71 30q6 4 3 12') + p('M40 46q10 4 20 0q0 22 -10 28q-10 -6 -10 -28z', WHT)),
  saami: person(WHT, 'happy', bun(INK) + o(50, 6, 18, 4), { front: p('M38 62l24 20', YEL) }),
  seller: person(GRN, 'happy', shortHair + p('M28 28q22 -10 44 0l-2 -7q-20 -9 -40 0z', RED)),

  // ---- Udambu ----
  mouth: p('M10 44q18 -22 32 -14q8 5 16 0q14 -8 32 14q-14 36 -40 36t-40 -36z', RED) + p('M20 45q30 -10 60 0q-10 22 -30 22t-30 -22z', '#7A1030') + p('M28 43q22 -7 44 0l-2 7h-40z', WHT),
  tongue: p('M10 36q40 -26 80 0q-6 26 -40 26t-40 -26z', '#7A1030') + p('M24 31q26 -14 52 0v7h-52z', WHT) + p('M34 46q16 -8 32 0v26q0 18 -16 18t-16 -18z', '#EC8A90') + p('M50 52v22'),
  eye: p('M6 50q44 -50 88 0q-44 50 -88 0z', WHT) + c(50, 50, 18, BLU) + c(50, 50, 8, INK) + c(56, 43, 3.5, WHT) + p('M20 28l-7 -9M50 18v-11M80 28l7 -9'),
  ear: p('M34 84q-14 -22 -12 -44q3 -30 30 -30q28 0 28 28q0 16 -14 24q-6 4 -8 14q-3 14 -14 14q-8 0 -10 -6z', SKIN) + p('M36 44q0 -20 16 -20t15 16q0 10 -12 14q-8 4 -5 14'),
  nose: p('M54 12q-2 24 -24 44q-10 12 4 18q4 12 18 10q18 4 20 -10q10 -8 2 -20q-12 -14 -10 -40z', SKIN) + dot(42, 74, 4) + dot(62, 74, 4),
  hand: p('M34 92v-22l-16 -16q-5 -8 3 -9l13 8v-32q0 -7 6 -7t6 7v-6q0 -7 6 -7t6 7v7q0 -6 6 -6t6 6v8q0 -5 5 -5t5 6v32q0 14 -10 22v7z', SKIN) + p('M46 21v24M58 22v23M70 32v14'),
  finger: p('M42 92q-16 -4 -16 -22v-8q0 -7 8 -7h6v-40q0 -8 8 -8t8 8v34l14 3q10 2 9 12l-3 18q-2 10 -14 10z', SKIN) + p('M56 49v10M68 53v9'),
  foot: p('M30 10h26v40q0 8 12 12q20 6 20 18q0 8 -10 8h-46q-6 0 -6 -8q4 -14 4 -28z', SKIN) + p('M76 88v-8M66 88v-7'),
  heart: p('M50 88q-42 -28 -42 -54q0 -22 21 -22q14 0 21 14q7 -14 21 -14q21 0 21 22q0 26 -42 54z', RED) + p('M22 34q0 -10 9 -11', 'none'),
  head: c(50, 52, 36, SKIN) + p('M15 46q0 -36 35 -36t35 36q-14 -16 -35 -16t-35 16z', INK) + dot(38, 54, 4) + dot(62, 54, 4) + p('M38 70q12 9 24 0'),
  arm: p('M12 80q-4 -20 8 -40l14 -26q8 -8 18 -2q6 6 -2 13l-10 6l-2 16q12 -14 28 -6q20 10 22 34q0 8 -10 8z', SKIN) + p('M46 58q8 -8 18 -2'),
  bone: p('M28 38a10 10 0 1 0 -12 12a10 10 0 1 0 14 10l40 -20a10 10 0 1 0 14 -10a10 10 0 1 0 -14 -10z', WHT),

  // ---- Iyarkai ----
  sun: p('M50 2l8 14l14 -9l1 17l17 1l-9 14l15 11l-15 11l9 14l-17 1l-1 17l-14 -9l-8 14l-8 -14l-14 9l-1 -17l-17 -1l9 -14l-15 -11l15 -11l-9 -14l17 -1l1 -17l14 9z', '#EE9240') + c(50, 50, 25, YEL) + dot(42, 47) + dot(58, 47) + p('M41 56q9 8 18 0'),
  moon: p('M62 8a43 43 0 1 0 28 62a36 36 0 0 1 -28 -62z', '#FFE58A') + p('M34 50q4 4 9 0M38 64q7 5 13 -1'),
  star: p('M50 6l13 29l31 3l-23 21l7 31l-28 -16l-28 16l7 -31l-23 -21l31 -3z', YEL),
  cloud: p('M24 74q-18 0 -18 -16t17 -16q3 -20 24 -20q18 0 23 16q24 -2 24 18q0 18 -20 18z', WHT),
  rain: p('M24 52q-18 0 -18 -15t17 -15q3 -16 24 -16q18 0 23 13q24 -2 24 16q0 17 -20 17z', '#C9D6EA') + ['24 62', '44 66', '64 62', '34 78', '54 82', '74 76'].map((s) => p(`M${s}q7 11 0 13t0 -13z`, BLU)).join(''),
  snow: ['M50 8v84M14 29l72 42M14 71l72 -42', 'M40 14l10 10l10 -10M40 86l10 -10l10 10M16 42l13 -4l-3 -13M84 58l-13 4l3 13M16 58l13 4l-3 13M84 42l-13 -4l3 -13'].map((d) => `<path d="${d}" stroke="${BLU}" stroke-width="6"/>`).join(''),
  wind: ['M6 36h54q14 0 14 -12t-12 -12t-10 10', 'M6 52h76q12 0 12 11t-11 11t-9 -9', 'M6 68h40q12 0 12 10t-11 10'].map((d) => `<path d="${d}" stroke="${BLU}" stroke-width="7"/>`).join(''),
  fire: p('M50 4q6 20 20 30q18 16 16 34q-4 26 -36 26t-36 -26q-1 -16 12 -28q2 10 9 12q-2 -28 15 -48z', '#E8703E') + p('M50 46q18 16 16 30q-3 14 -16 14t-16 -14q0 -14 16 -30z', YEL) + dot(43, 74, 2.5) + dot(57, 74, 2.5),
  bolt: p('M58 4l-38 52h24l-8 40l44 -56h-26z', YEL),
  water: p('M50 6q34 40 34 58q0 30 -34 30t-34 -30q0 -18 34 -58z', BLU) + dot(41, 62) + dot(59, 62) + p('M42 72q8 7 16 0') + p('M28 62q2 -12 8 -20', 'none'),
  sea: r(2, 40, 96, 54, 6, BLU) + p('M2 44q12 -16 24 0t24 0t24 0t24 0v10h-96z', SKY) + p('M14 68q8 -8 16 0M52 78q8 -8 16 0'),
  river: p('M36 4q30 20 4 42t10 50h38q-32 -28 -10 -48t-10 -44z', BLU) + p('M52 18q12 10 2 22M58 66q-2 12 8 22'),
  pond: o(50, 58, 46, 26, BLU) + o(50, 55, 34, 15, SKY) + p('M20 40v-22M28 40v-16M84 44v-20') + o(64, 58, 9, 4, GRN),
  mountain: p('M2 90l32 -58l14 22l18 -40l32 76z', '#5C9E6E') + p('M66 14l-10 22l9 -4l5 8l7 -4z', WHT) + p('M34 32l-8 15l8 -3l7 4z', WHT),
  tree,
  forest: `<g transform="translate(-8 2) scale(.66)">${tree}</g><g transform="translate(42 2) scale(.66)">${tree}</g><g transform="translate(12 26) scale(.74)">${tree}</g>`,
  bamboo: [24, 46, 68].map((x, i) => r(x, 6 + i * 5, 12, 84 - i * 5, 4, GRN) + p(`M${x} 36h12M${x} 62h12`)).join('') + p('M58 22q12 -14 22 -6q-10 10 -22 6zM36 40q-14 -12 -22 -4q10 9 22 4z', '#93C98A'),
  flower: flower(PINK),
  bluepoo: flower('#5B7FE0'),
  grass: p('M8 88q0 -40 -4 -52q20 14 20 38q0 -40 10 -58q14 22 12 56q4 -40 22 -56q-2 26 -4 54q8 -28 28 -36q-10 24 -8 54z', GRN),
  paddy: p('M50 94q-4 -40 4 -66') + p('M50 72q-26 -6 -34 -26M52 66q26 -2 34 -22') + [[54, 24], [64, 18], [48, 34], [66, 32], [58, 42], [44, 46], [74, 24]].map(([x, y]) => o(x, y, 6, 9, YEL)).join(''),
  leaf: p('M14 86q-6 -70 74 -76q2 80 -64 72z', GRN) + p('M14 90q20 -40 52 -56M36 60v-18M48 48h18'),
  seed: o(38, 44, 20, 26, '#C9A15A') + o(66, 62, 16, 22, '#E4C27A') + p('M34 30q-6 10 -2 20'),
  stone: p('M8 78q-2 -30 20 -38q16 -22 38 -10q28 8 26 48z', GRY) + p('M34 50l10 8M62 44l-6 12'),
  soil: p('M4 52q46 -16 92 0v38h-92z', BRN) + p('M4 52q46 -16 92 0v8q-46 -14 -92 0z', GRN) + dot(26, 76) + dot(52, 70) + dot(74, 80),
  field: p('M4 84l14 -52h64l14 52z', '#94C080') + p('M50 32v52M11 58h78') + [[30, 48], [66, 48], [28, 74], [70, 74]].map(([x, y]) => p(`M${x} ${y}v-10M${x - 5} ${y - 7}l5 7l5 -7`)).join(''),
  hole: o(50, 66, 44, 20, BRN) + o(50, 66, 32, 12, '#4A2A16'),
  ice: p('M20 34l30 -16l32 14v36l-30 18l-32 -16z', SKY) + p('M20 34l32 14l30 -16M52 48v38') + p('M28 46v14', 'none'),
  gem: p('M24 20h52l18 24l-44 46l-44 -46z', '#74C7BE') + p('M6 44h88M24 20l12 24l14 46l14 -46l12 -24M36 44l14 -24l14 24'),
  rainbow: [['44', RED], ['35', YEL], ['26', GRN], ['17', BLU]].map(([a, f]) => p(`M${50 - +a} 78a${a} ${a} 0 0 1 ${+a * 2} 0z`, f)).join('') + p('M42 78a8 8 0 0 1 16 0z', WHT),
  globe: c(50, 50, 40, BLU) + p('M30 18q24 6 16 22q-20 4 -14 18q-10 6 -20 -4q0 -24 18 -36zM60 46q22 -10 28 4q-2 22 -18 30q-18 -14 -10 -34z', GRN) + dot(42, 62) + dot(58, 62) + p('M43 71q7 5 14 0'),

  // ---- Vilangu ----
  fish: p('M8 50q24 -34 56 -10l26 -18q-6 28 0 56l-26 -18q-32 24 -56 -10z', '#EE9550') + c(26, 45, 5, WHT) + dot(26, 45, 2) + p('M42 34q8 16 0 32M56 38q5 12 0 24'),
  bird: o(48, 56, 30, 26, SKY) + c(66, 34, 17, SKY) + p('M82 30l16 6l-16 7z', '#EE9550') + dot(70, 31) + p('M28 50q18 -10 32 6q-12 18 -32 -6z', BLU) + p('M20 56l-16 -10l6 20zM42 82v12M54 82v12'),
  dog: r(18, 50, 54, 26, 12, '#E9B872') + p('M26 74v16M36 74v16M56 74v16M66 74v16M18 56q-14 -6 -10 -20') + c(70, 38, 20, '#E9B872') + p('M54 24q-12 4 -8 24q10 0 12 -14zM86 24q12 4 8 24q-10 0 -12 -14z', BRN) + dot(63, 36) + dot(77, 36) + o(70, 45, 5, 3.5, INK) + p('M66 51q4 8 8 0z', RED),
  cat: p('M30 90q-6 -34 20 -36t20 36z', '#8E98AE') + p('M28 40l-2 -28l16 10h16l16 -10l-2 28q0 20 -22 20t-22 -20z', '#8E98AE') + dot(42, 36) + dot(58, 36) + p('M46 45l4 4l4 -4M20 42l12 2M80 42l-12 2M70 84q22 0 18 -24'),
  cow: r(12, 42, 58, 34, 12, WHT) + p('M20 74v18M32 74v18M52 74v18M62 74v18M12 50q-10 8 -6 24') + p('M22 42q14 0 14 12q-10 10 -20 -2zM46 62q12 -4 14 8q-10 6 -14 -8z', INK) + p('M58 20q-10 -4 -10 -14M90 20q8 -4 8 -14') + r(56, 18, 36, 40, 14, WHT) + o(74, 50, 17, 10, '#FFB3BE') + dot(66, 33) + dot(82, 33) + dot(69, 50, 2) + dot(79, 50, 2),
  horse: p('M12 50q24 -10 40 -4l14 -32l18 10l10 20l-8 8l-14 -4l-6 20q0 8 -6 8h-34q-14 0 -14 -26z', BRN) + p('M20 74v18M30 76v16M50 76v16M60 72v20M12 52q-10 10 -6 26') + p('M66 14q-14 10 -16 32l8 2q2 -20 12 -28z', INK) + dot(76, 28),
  sheep: [[26, 48], [40, 38], [56, 40], [66, 52], [54, 66], [36, 66], [24, 60], [46, 54]].map(([x, y]) => c(x, y, 14, WHT)).join('') + `<ellipse cx="45" cy="54" rx="24" ry="16" fill="${WHT}" stroke="none"/>` + p('M34 78v14M56 78v14') + o(78, 48, 13, 16, '#4B3B52') + p('M66 38l-8 -6M90 38l8 -6') + c(74, 45, 3, WHT) + c(83, 45, 3, WHT),
  pig: o(46, 58, 34, 24, '#F2B3BF') + p('M26 78v14M38 80v12M56 80v12M66 76v16M12 56q-10 -8 -4 -14t8 8') + c(70, 46, 20, '#F2B3BF') + p('M56 32l-2 -14l14 8zM84 32l2 -14l-14 8z', '#E48C9E') + o(72, 52, 9, 7, '#E48C9E') + dot(69, 52, 2) + dot(76, 52, 2) + dot(63, 41) + dot(79, 41),
  snake: `<path d="M10 82q18 12 26 -8t22 -8t22 -14t-14 -20" stroke-width="18"/><path d="M10 82q18 12 26 -8t22 -8t22 -14t-14 -20" stroke="#79B46A" stroke-width="12"/>` + o(64, 26, 15, 12, '#79B46A') + dot(59, 23) + dot(69, 23) + `<path d="M50 30l-12 4l-6 -4M38 34l-4 6" stroke="${RED}"/>`,
  turtle: p('M22 72v14M66 72v14M8 66l8 4') + p('M80 60q-2 -20 10 -20q10 2 6 14q-4 14 -18 14z', '#94C080') + p('M12 70q0 -46 34 -46t36 46z', '#3E8E54') + p('M30 70l6 -22h22l6 22M36 48l-6 -16M58 48l6 -14') + dot(89, 48, 2.5),
  worm: [18, 32, 46, 60].map((x, i) => c(x, 64 - (i % 2) * 8, 13, '#93C98A')).join('') + c(76, 50, 17, '#93C98A') + dot(71, 48) + dot(83, 48) + p('M72 57q5 4 10 0M70 34l-6 -14M82 34l6 -14'),
  shell: p('M50 88l-14 -8q-34 -20 -26 -44q10 -24 40 -24t40 24q8 24 -26 44z', '#FFC4A8') + p('M50 86v-72M42 82l-20 -58M58 82l20 -58'),

  // ---- Saapaadu ----
  bowl: p('M22 46q4 -26 28 -26t28 26z', WHT) + p('M10 46h80q-2 40 -40 40t-40 -40z', RED) + p('M38 12q-6 -6 0 -10M54 12q-6 -6 0 -10') + p('M34 86h32v6h-32z', RED),
  meat: o(42, 44, 34, 28, '#CC5F4B') + o(38, 40, 16, 11, '#F0A08E') + p('M66 62l16 16', 'none') + p('M64 66l14 14q-4 12 6 12t8 -10q10 0 6 -10t-12 -4l-14 -12z', WHT),
  veg: p('M34 36q26 -8 34 14q-6 30 -48 44q-6 -34 14 -58z', '#EC8B42') + p('M44 34q-12 -20 -2 -28q10 6 10 24q6 -18 20 -16q0 14 -18 22z', GRN) + p('M30 56l12 4M28 70l10 4'),
  cake: p('M8 54q0 -14 42 -14t42 14v24q0 12 -42 12t-42 -12z', '#FFD9A0') + p('M8 54q0 -14 42 -14t42 14q-8 14 -16 4q-8 12 -16 2q-10 12 -18 0q-10 10 -18 -2q-10 8 -16 -4z', '#E88BA3') + c(50, 30, 10, RED) + p('M50 20q2 -10 10 -12'),
  cup: p('M26 18h48l-6 72h-36z', WHT) + p('M29 44h42l-4 42h-34z', SKY) + p('M56 40l14 -34h12', 'none'),
  tea: cup + p('M26 42h40l-1 10h-38z', '#B5652B') + p('M36 26q-6 -7 0 -13t0 -11M52 26q-6 -7 0 -13t0 -11'),
  pot: p('M18 42h64v30q0 18 -18 18h-28q-18 0 -18 -18z', GRY) + p('M18 52h-12M82 52h12') + p('M12 42q38 -24 76 0z', '#8E98AE') + c(50, 26, 5, RED),
  pill: `<g transform="rotate(-35 50 50)">${r(12, 34, 76, 32, 16, WHT)}${p('M50 34h22a16 16 0 0 1 0 32h-22z', RED)}</g>`,

  // ---- Edam ----
  house,
  roof: p('M4 74l46 -48l46 48h-14l-32 -32l-32 32z', RED) + p('M50 26v-10'),
  gate: gateBody + r(26, 40, 23, 48, 2, YEL) + r(51, 40, 23, 48, 2, YEL) + dot(44, 64) + dot(56, 64),
  gateopen: gateBody + p('M26 40l-14 8v46l14 -6zM74 40l14 8v46l-14 -6z', YEL),
  shop: r(14, 40, 72, 50, 3, '#FFE3A6') + p('M8 40l8 -26h68l8 26q-10 12 -21 0q-10 12 -21 0q-10 12 -21 0q-11 12 -21 0z', RED) + p('M29 40l5 -26M50 40v-26M71 40l-5 -26') + r(22, 58, 26, 20, 2, SKY) + r(58, 56, 18, 34, 2, BRN),
  school: r(10, 44, 80, 46, 3, '#FFE3A6') + p('M32 46l18 -24l18 24z', RED) + p('M50 22v-18') + p('M50 4h16l-4 5l4 5h-16z', YEL) + r(43, 64, 14, 26, 2, BRN) + r(18, 56, 14, 14, 1, SKY) + r(68, 56, 14, 14, 1, SKY) + c(50, 40, 4, WHT),
  temple: r(22, 58, 56, 32, 2, '#FFE3A6') + p('M22 58l6 -16h44l6 16zM30 42l5 -14h30l5 14zM37 28l5 -12h16l5 12z', '#EE9550') + p('M50 16v-10') + c(50, 5, 3, YEL) + r(42, 68, 16, 22, 8, BRN),
  hospital: r(14, 24, 72, 66, 4, WHT) + c(50, 42, 13, RED) + `<path d="M50 34v16M42 42h16" stroke="${WHT}" stroke-width="5"/>` + r(42, 66, 16, 24, 2, SKY) + r(21, 64, 13, 12, 1, SKY) + r(66, 64, 13, 12, 1, SKY),
  building: r(24, 10, 52, 80, 3, '#93AEE6') + [20, 36, 52].map((y) => [32, 46, 60].map((x) => r(x, y, 8, 9, 1, YEL)).join('')).join('') + r(43, 70, 14, 20, 1, INK),
  castle: p('M20 90l5 -26h50l5 26z', GRY) + p('M12 64q12 -4 16 -14h44q4 10 16 14z', INK) + r(32, 38, 36, 12, 0, WHT) + p('M24 38q10 -4 13 -13h26q3 9 13 13z', INK) + r(40, 14, 20, 11, 0, WHT) + p('M30 14l20 -12l20 12z', INK) + r(43, 74, 14, 16, 1, BRN),
  door: r(24, 8, 52, 82, 4, BRN) + r(32, 16, 36, 28, 2, '#C98D66') + r(32, 52, 36, 30, 2, '#C98D66') + c(66, 50, 4, YEL),
  window: r(14, 14, 72, 72, 5, BRN) + r(22, 22, 56, 56, 2, SKY) + p('M50 22v56M22 50h56') + p('M30 40l10 -10', 'none'),
  road: p('M34 8h32l28 84h-88z', '#7B87A3') + `<path d="M50 16v10M50 40v14M50 68v18" stroke="${WHT}" stroke-width="6"/>`,
  signpost: r(46, 12, 8, 80, 2, BRN) + p('M50 16h32l12 11l-12 11h-32z', YEL) + p('M50 44h-32l-12 11l12 11h32z', RED),
  map: p('M8 24l28 -10l28 10l28 -10v62l-28 10l-28 -10l-28 10z', '#D7F0B8') + p('M36 14v62M64 24v62') + `<path d="M18 62q10 -20 24 -12t26 -12" stroke="${RED}" stroke-dasharray="6 6"/>` + p('M70 32l12 12M82 32l-12 12'),

  // ---- Vandi ----
  car: p('M6 60q0 -10 14 -12l12 -20h34l14 20q14 2 14 14v12h-88z', RED) + p('M34 34h13v14h-21zM53 34h11l9 14h-20z', SKY) + c(26, 74, 11, INK) + c(26, 74, 4, WHT) + c(74, 74, 11, INK) + c(74, 74, 4, WHT),
  train: r(10, 14, 80, 62, 12, GRN) + r(20, 24, 26, 24, 3, SKY) + r(54, 24, 26, 24, 3, SKY) + r(10, 54, 80, 7, 0, WHT) + c(24, 68, 4, YEL) + c(76, 68, 4, YEL) + p('M26 76l-10 16M74 76l10 16M20 86h60'),
  cart: p('M12 40h64v24h-64z', BRN) + p('M28 40v24M44 40v24M60 40v24M76 56l20 -10') + c(32, 74, 15, YEL) + p('M32 59v30M17 74h30') + c(64, 74, 15, YEL) + p('M64 59v30M49 74h30'),
  bike: c(24, 66, 20, WHT) + c(76, 66, 20, WHT) + `<path d="M24 66l16 -32h26l10 32M40 34l12 32l14 -32M52 66h-28" stroke="${RED}" stroke-width="6"/>` + p('M32 28h16M66 34l-4 -14h14'),
  boat: p('M6 58h88l-16 28h-56z', WHT) + p('M50 58v-48l32 40h-32', YEL) + p('M22 58l28 -34v34', '#FFE9A8'),
  wheel: c(50, 50, 40, BRN) + c(50, 50, 28, '#FFE3A6') + p('M50 22v56M22 50h56M30 30l40 40M70 30l-40 40') + c(50, 50, 7, INK),

  // ---- Porul ----
  book: p('M50 26q-20 -14 -42 -6v58q22 -8 42 6q20 -14 42 -6v-58q-22 -8 -42 6z', WHT) + p('M50 26v58M18 34q12 -3 22 3M18 48q12 -3 22 3M18 62q12 -3 22 3M82 34q-12 -3 -22 3M82 48q-12 -3 -22 3M82 62q-12 -3 -22 3'),
  paper: p('M20 6h44l18 18v70h-62z', WHT) + p('M64 6v18h18M32 40h38M32 54h38M32 68h24'),
  pen: `<g transform="rotate(35 50 50)">${r(42, 4, 16, 62, 4, BRN)}${r(41, 58, 18, 10, 2, YEL)}${p('M42 68h16q2 14 -8 26q-10 -12 -8 -26z', INK)}</g>`,
  phone,
  tv: r(6, 18, 88, 58, 7, INK) + r(13, 25, 74, 44, 3, SKY) + p('M42 34l22 13l-22 13z', RED) + p('M34 76l-6 14M66 76l6 14'),
  clock: c(50, 52, 38, WHT) + p('M50 52v-24M50 52l16 10') + dot(50, 52, 4) + p('M50 18v5M50 81v5M16 52h5M79 52h5M20 18l-10 10M80 18l10 10'),
  calendar: r(12, 18, 76, 72, 6, WHT) + p('M12 24q0 -6 6 -6h64q6 0 6 6v16h-76z', RED) + p('M32 10v16M68 10v16') + [52, 68, 80].map((y) => [28, 43, 58, 73].map((x) => dot(x, y, 3.5)).join('')).join(''),
  coin,
  note: r(6, 26, 88, 48, 5, '#BFE8B0') + c(50, 50, 15, WHT) + text('円', 50, 57, 20) + p('M16 36h10M74 64h10'),
  gold: p('M10 84l8 -24h26l8 24zM48 84l8 -24h26l8 24zM29 58l8 -24h26l8 24z', YEL) + p('M30 16l-8 -8M50 20v-14M70 16l8 -8'),
  bag: p('M16 36h68l6 54h-80z', '#EE9550') + p('M34 44v-12q0 -18 16 -18t16 18v12') + dot(40, 60) + dot(60, 60) + p('M42 70q8 7 16 0'),
  box: p('M10 34l40 -16l40 16v42l-40 16l-40 -16z', '#E4B06A') + p('M10 34l40 16l40 -16M50 50v42M30 26l40 16v12'),
  gift: r(14, 42, 72, 48, 4, RED) + r(8, 30, 84, 16, 4, RED) + r(43, 30, 14, 60, 0, YEL) + p('M50 30q-28 -4 -22 -18t22 18q28 -4 22 -18t-22 18z', YEL),
  key: c(28, 50, 19, YEL) + c(28, 50, 7, WHT) + p('M46 45h44v10h-6v12h-9v-12h-7v9h-9v-9h-13z', YEL),
  bed: r(8, 30, 9, 56, 3, BRN) + r(84, 46, 9, 40, 3, BRN) + r(14, 54, 74, 20, 4, WHT) + p('M44 52h44v22h-44z', BLU) + r(18, 44, 24, 14, 6, YEL),
  chair: r(26, 8, 48, 44, 6, RED) + r(20, 50, 60, 13, 4, RED) + p('M28 63v28M72 63v28', 'none'),
  table: r(6, 38, 88, 13, 4, BRN) + r(16, 51, 9, 40, 2, BRN) + r(75, 51, 9, 40, 2, BRN),
  lid: p('M10 66q0 -36 40 -36t40 36z', BLU) + c(50, 24, 7, YEL) + r(6, 64, 88, 10, 5, BLU),
  sword,
  axe: `<g transform="rotate(25 50 50)">${r(45, 10, 10, 82, 4, BRN)}${p('M55 14q26 -8 34 6v26q-14 10 -34 -2z', GRY)}</g>`,
  bow: `<path d="M30 6q50 40 0 88" stroke-width="9"/><path d="M30 6q50 40 0 88" stroke="${BRN}" stroke-width="4"/>` + p('M30 6v88') + p('M20 50h64M84 50l-12 -7M84 50l-12 7'),
  arrow: p('M6 47h64v6h-64z', BRN) + p('M66 34l28 16l-28 16z', GRY) + p('M6 50l-2 -14l14 8zM6 50l-2 14l14 -8z', RED),
  spear: `<g transform="rotate(35 50 50)">${r(47, 24, 6, 72, 2, BRN)}${p('M50 0l11 20l-11 12l-11 -12z', GRY)}</g>`,
  thread: r(24, 10, 52, 13, 4, BRN) + r(24, 74, 52, 13, 4, BRN) + p('M32 23h36v51h-36z', RED) + p('M32 34l36 6M32 46l36 6M32 58l36 6') + p('M68 66q24 0 22 26', 'none'),
  shirt: p('M34 10q16 14 32 0l28 14l-9 24l-15 -5v46h-40v-46l-15 5l-9 -24z', BLU) + p('M34 10q16 22 32 0') + dot(50, 44, 2.5) + dot(50, 60, 2.5),
  hat: o(50, 70, 44, 13, YEL) + p('M26 68q0 -44 24 -44t24 44q-24 10 -48 0z', YEL) + p('M26 58q24 10 48 0v9q-24 10 -48 0z', RED),
  umbrella: p('M6 50q4 -40 44 -40t44 40q-11 -9 -22 0q-11 -9 -22 0q-11 -9 -22 0q-11 -9 -22 0z', '#8A5AA8') + p('M50 48v34q0 10 -9 10t-9 -9M50 10v-6'),
  broom: r(46, 4, 8, 50, 3, BRN) + p('M36 54h28l12 38h-52z', YEL) + p('M40 66l-4 24M50 66v26M60 66l4 24') + r(34, 50, 32, 9, 3, RED),
  flag: r(16, 6, 7, 86, 3, BRN) + p('M23 12q18 -10 34 0t34 0v40q-18 10 -34 0t-34 0z', RED) + c(57, 32, 10, YEL),
  drum: p('M12 34v34q0 18 38 18t38 -18v-34z', RED) + o(50, 34, 38, 15, WHT) + p('M12 40l19 42l19 -34l19 34l19 -42') + p('M30 28l-18 -20M70 28l18 -20'),
  music: p('M36 74v-54l46 -10v54') + o(26, 75, 12, 9, RED) + o(72, 65, 12, 9, RED) + p('M36 34l46 -10v-14l-46 10z', INK),
  hammer: `<g transform="rotate(20 50 50)">${r(45, 28, 11, 64, 4, BRN)}${p('M24 10h42q14 0 20 16h-20v8h-42z', GRY)}</g>`,
  stick: `<g transform="rotate(12 50 50)">${r(44, 6, 12, 86, 5, BRN)}</g>`,
  camera: r(8, 28, 84, 56, 8, INK) + p('M34 28l6 -12h20l6 12z', INK) + c(50, 56, 21, GRY) + c(50, 56, 13, BLU) + c(80, 38, 4, YEL),
  ball: c(50, 50, 38, RED) + p('M24 22q18 28 0 56M76 22q-18 28 0 56') + p('M34 40h6M34 50h6M34 60h6M60 40h6M60 50h6M60 60h6'),
  trophy: p('M26 10h48v26q0 24 -24 24t-24 -24z', YEL) + p('M26 18h-16q0 24 20 26M74 18h16q0 24 -20 26') + p('M45 60h10v14h-10z', YEL) + r(28, 74, 44, 14, 3, BRN) + text('1', 50, 42, 26),
  crown: p('M10 78l-4 -50l24 20l20 -34l20 34l24 -20l-4 50z', YEL) + c(50, 62, 6, RED) + c(26, 64, 4, BLU) + c(74, 64, 4, BLU),
  bulb: p('M50 8q30 0 30 30q0 14 -12 24q-4 4 -4 10h-28q0 -6 -4 -10q-12 -10 -12 -24q0 -30 30 -30z', YEL) + r(36, 72, 28, 9, 3, GRY) + r(40, 81, 20, 9, 4, GRY) + p('M42 40l8 10l8 -10v32M50 50v22'),
  candle: r(38, 40, 24, 50, 4, WHT) + p('M50 40v-8') + p('M50 4q14 18 0 30q-14 -12 0 -30z', '#EE9240') + o(50, 90, 30, 6, YEL),
  ticket: p('M8 28h84v14a8 8 0 0 0 0 16v14h-84v-14a8 8 0 0 0 0 -16z', YEL) + `<path d="M34 30v40" stroke-dasharray="5 6"/>` + p('M62 36l5 10l10 1l-8 7l3 10l-10 -6l-9 6l2 -10l-7 -7l10 -1z', RED),
  shoe: p('M8 74q0 -14 8 -30l20 8q16 -8 26 4q6 8 24 10q8 2 8 12z', RED) + r(8, 74, 86, 11, 4, WHT) + p('M40 52l6 10M50 50l6 10'),

  // ---- Kuri ----
  bubble: bubble + dot(34, 42, 4.5) + dot(52, 42, 4.5) + dot(70, 42, 4.5),
  question: c(50, 50, 42, '#6E62B8') + text('?', 50, 72, 64, WHT),
  arrowup: arrow(0),
  arrowright: arrow(90),
  arrowdown: arrow(180),
  arrowleft: arrow(270),
  tick: c(50, 50, 42, GRN) + `<path d="M28 52l16 16l30 -34" stroke="${WHT}" stroke-width="11"/>`,
  cross: c(50, 50, 42, RED) + `<path d="M33 33l34 34M67 33l-34 34" stroke="${WHT}" stroke-width="11"/>`,
  zzz: text('Z', 28, 86, 44, BLU) + text('z', 56, 58, 36, BLU) + text('z', 78, 34, 28, BLU),
}

/** Oru padam-oda full SVG. "=100" na 100 nu ezhuthu. */
export function propSvg(name: string): string | undefined {
  const inner = name.startsWith('=')
    ? r(4, 24, 92, 52, 14, YEL) + text(name.slice(1).replace(/[<>&"]/g, ''), 50, name.length > 5 ? 60 : 65, name.length > 5 ? 27 : 38)
    : shapes[name]
  if (!inner) return undefined
  return `<svg viewBox="-4 -4 108 108" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`
}

export const propNames = Object.keys(shapes)
