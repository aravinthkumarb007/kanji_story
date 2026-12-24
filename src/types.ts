// App full-a use pannura data types. Pudhu kanji-na indha format-la data mattum podhum.

export interface Part {
  /** KanjiVG-la irukkura component letter. Example: 言 */
  text: string
  meaningTanglish: string
  colour: string
  /** Optional. KanjiVG-la per illadha part-ku kodu numbers (1-la irundhu). */
  strokes?: number[]
}

/** src/data/parts-ja.json: part-oda artham Japanese-la. */
export interface PartJa {
  word: string
  kana: string
  /** true = kadhai-kku naama vecha per. Andha kodu-oda unmaiyaana artham illa. */
  story?: boolean
}

export interface Lesson {
  no: number
  kanji: string
  /** Kun reading / On reading. Example: はな（します） / ワ */
  reading: string
  meaningTanglish: string
  /** Oru part mattum irundhaa, kanji pirikka mudiyaadhu nu artham. */
  parts: Part[]
  /** Oru line = oru scene. */
  storyTanglish: string[]
  /** Ovvoru line-kum padam + action. Example: "kutti:run+tree". README paarunga. */
  acts?: string[]
  /** Optional. Pirikka mudiyaadha kanji-ku kaatura padam. */
  picture?: string
  exampleWord: string
  exampleReading: string
  exampleMeaningTanglish: string
  quizQuestion: string
  quizAnswer: string
  /** Munnaadi episode-la kadaisiya nadandhadhu. src/data/index.ts thaana podum, JSON-la ezhudha venaam. */
  before?: { line: string; act?: string }
}

/** src/data/story.json: 320 kanji-um orae thodar kadhai. from = endha episode-la irundhu. */
export interface Chapter { from: number; title: string; sum: string }
export interface Character { from: number; name: string; prop: string; who: string }

/** scripts/build-strokes.mjs uruvaakkura data. */
export interface Glyph {
  strokes: string[]
  /** Ovvoru part-ku endha strokes (0-la irundhu). */
  parts: number[][]
  /** Endha part-layum illadha strokes. */
  rest: number[]
}

export interface CheckItem {
  kanji: string
  vagai: 'pdf' | 'parts' | 'story'
  kaaranam: string
}

/** scripts/build-voice.py uruvaakkura data. Ellaam MP3-la endha second: [aarambam, mudivu]. */
export interface Cue {
  dur: number
  hook: [number, number]
  parts: [number, number][]
  /** Ovvoru part-oda Japanese word (rendu thadava) sollura neram. */
  ja: [number, number][]
  /** "Munnaadi nadandhadhu", appuram munnaadi episode-oda kadaisi line. Mudhal episode-ku irukkaadhu. */
  before?: [number, number][]
  /** Ovvoru kadhai line-kum adhoda sentences. */
  story: [number, number][][]
  combine: [number, number]
  /** "a plus b serndhaa..." mudinju artham solla aarambikkura neram. */
  reveal: number
  example: [number, number]
  quiz: [number, number][]
}
