// Idhu varaikkum nadandha kadhai: mudinja paguthi churukkam, indha paguthi-oda episodes, characters.
// Naduvula irundhu paakka aarambichaalum kadhai puriyanum. Innum varaadhadha inga solla maattom.
import { propSvg } from '../anim/props'
import { cast, chapterAt, chapters, lessons } from '../data'

export function SoFar({ no }: { no: number }) {
  const now = chapterAt(no)
  const episodes = lessons.filter((l) => l.no >= chapters[now].from && l.no < no)
  return (
    <details className="so-far">
      <summary>Idhu varaikkum nadandhadhu</summary>
      <ul className="cast">
        {cast.filter((c) => c.from <= no).map((c) => (
          <li key={c.name}>
            <i dangerouslySetInnerHTML={{ __html: propSvg(c.prop) ?? '' }} />
            <span><b>{c.name}</b> <small>{c.who}</small></span>
          </li>
        ))}
      </ul>
      {chapters.slice(0, now).map((c, i) => (
        <section key={c.from}>
          <h3><a href={`#kanji-${c.from}`}>{i + 1}. {c.title}</a></h3>
          <p>{c.sum}</p>
        </section>
      ))}
      <section>
        <h3>{now + 1}. {chapters[now].title}</h3>
        {episodes.length ? (
          <ol>
            {episodes.map((l) => (
              <li key={l.no}><a href={`#kanji-${l.no}`}><b lang="ja">{l.kanji}</b> <span>{l.storyTanglish.at(-1)}</span></a></li>
            ))}
          </ol>
        ) : <p>Indha paguthi ippo dhaan aarambikkudhu.</p>}
      </section>
    </details>
  )
}
