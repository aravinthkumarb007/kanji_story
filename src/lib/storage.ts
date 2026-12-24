// Browser-la save pannura vishayam. localStorage illana-lum app odum.

const KEY = 'kanji-kadhai'

export interface Saved {
  learned: string[]
  sound: boolean
  voice: boolean
  speed: number
}

const empty: Saved = { learned: [], sound: false, voice: true, speed: 1 }

export function load(): Saved {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return empty
  }
}

export function save(data: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    // Save aagala-na paravaalla. App thodarndhu odum.
  }
}
