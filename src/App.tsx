// Endha screen kaatanum nu URL hash solludhu: #kanji-64, #paarkanum, illana home.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { lessons } from './data'
import { load, save, type Saved } from './lib/storage'
import { setSound } from './lib/sound'
import { CheckScreen } from './screens/CheckScreen'
import { Home } from './screens/Home'
import { Player } from './screens/Player'

const readHash = () => location.hash.slice(1)

export function App() {
  const [hash, setHash] = useState(readHash)
  const [saved, setSaved] = useState<Saved>(load)
  const homeScroll = useRef(0)

  useEffect(() => {
    const onHash = () => {
      // Home-la irundhu pogumbodhu enga irundhom nu nyabagam vechukuvom
      if (document.querySelector('.home')) homeScroll.current = window.scrollY
      setHash(readHash())
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const update = useCallback((change: Partial<Saved>) => {
    setSaved((old) => {
      const next = { ...old, ...change }
      save(next)
      return next
    })
  }, [])

  const toggleLearned = (kanji: string) =>
    update({ learned: saved.learned.includes(kanji) ? saved.learned.filter((k) => k !== kanji) : [...saved.learned, kanji] })

  const at = lessons.findIndex((l) => `kanji-${l.no}` === hash)
  const screen = at >= 0 ? 'player' : hash === 'paarkanum' ? 'check' : 'home'

  useLayoutEffect(() => {
    window.scrollTo(0, screen === 'home' ? homeScroll.current : 0)
  }, [screen])

  useEffect(() => {
    if (saved.sound) setSound(true)
    // Mudhal thadava mattum
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (screen === 'player') {
    return (
      <Player
        key={hash}
        lesson={lessons[at]}
        saved={saved}
        update={update}
        toggleLearned={toggleLearned}
        onClose={() => (location.hash = 'home')}
        onNext={() => (location.hash = `kanji-${lessons[(at + 1) % lessons.length].no}`)}
      />
    )
  }
  if (screen === 'check') return <CheckScreen />
  return <Home learned={saved.learned} />
}
