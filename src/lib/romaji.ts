// Hiragana / katakana -> English letters. Example: はなします -> hanashimasu

const base: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'o', ん: 'n',
}
const small: Record<string, string> = { ゃ: 'ya', ゅ: 'yu', ょ: 'yo' }

/** Katakana-va hiragana-va maathum. */
export const toHiragana = (s: string) =>
  s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))

export function romaji(kana: string): string {
  const text = toHiragana(kana.replace(/[（）()]/g, ''))
  let out = ''
  let double = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === 'っ') {
      double = true
      continue
    }
    if (c === 'ー') {
      out += out.at(-1) ?? ''
      continue
    }
    let r = base[c] ?? c
    const y = small[text[i + 1]]
    if (y) {
      // しゃ -> sha, きゃ -> kya
      r = /^(sh|ch|j)/.test(r) ? r.slice(0, -1) + y.slice(1) : r.slice(0, -1) + y
      i++
    }
    if (double) {
      r = (r.startsWith('ch') ? 't' : r[0]) + r
      double = false
    }
    out += r
  }
  return out
}

/**
 * Search-ku mattum: はなします -> はなす, はなしる.
 * Endha verb type nu PDF-la illa. Adhanaala rendu vidhamum search-la serkkurom, screen-la kaata maatom.
 */
export function plainForms(kana: string): string[] {
  const stem = toHiragana(kana.replace(/[（）]/g, '')).match(/^(.+)ます$/)?.[1]
  if (!stem) return []
  const i = 'いきぎしちにびみり'.indexOf(stem.at(-1)!)
  const godan = i < 0 ? [] : [stem.slice(0, -1) + 'うくぐすつぬぶむる'[i]]
  return [stem + 'る', ...godan]
}
