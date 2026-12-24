// "check pannanum" list: doubt irukkura kanji ellaam inga.
import { Icon } from '../components/Icon'
import { checkList, lessons } from '../data'

const groups = {
  pdf: ['PDF doubt', 'PDF-la clear-a illadha vishayam. Guess pannala.'],
  parts: ['Parts doubt', 'Kodu ellaam correct. Part-oda artham mattum paarkanum.'],
  story: ['Kadhai weak', 'Innum nalla kadhai vechaa super-a irukkum.'],
} as const

export function CheckScreen() {
  return (
    <main className="check">
      <a className="icon-btn" href="#home" aria-label="Thirumba po"><Icon name="back" /></a>
      <h1>Check pannanum</h1>
      {(Object.keys(groups) as (keyof typeof groups)[]).map((key) => {
        const list = checkList.filter((c) => c.vagai === key)
        // Orae kaaranam irukkura kanji-a onna kaatuvom
        const byReason = Map.groupBy(list, (c) => c.kaaranam)
        return (
          <section key={key}>
            <h2>{groups[key][0]} ({new Set(list.map((c) => c.kanji)).size})</h2>
            <p>{groups[key][1]}</p>
            {[...byReason].map(([reason, items]) => (
              <div key={reason} className="check-row">
                <div className="check-kanji">
                  {items.map((c) => (
                    <a key={c.kanji} lang="ja" href={`#kanji-${lessons.find((l) => l.kanji === c.kanji)?.no}`}>{c.kanji}</a>
                  ))}
                </div>
                <p>{reason}</p>
              </div>
            ))}
          </section>
        )
      })}
    </main>
  )
}
