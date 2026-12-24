// Button icons. Ellaam simple shapes.
const paths = {
  play: 'M7 4l13 8l-13 8z',
  pause: 'M6 4h4v16h-4zM14 4h4v16h-4z',
  replay: 'M12 5a8 8 0 1 1 -7.4 5M4 3v7h7',
  close: 'M5 5l14 14M19 5l-14 14',
  check: 'M4 13l5 5l11 -12',
  soundOn: 'M4 9h4l5 -5v16l-5 -5h-4zM16.5 8.5q3 3.5 0 7M19 6q5 6 0 12',
  soundOff: 'M4 9h4l5 -5v16l-5 -5h-4zM17 9l5 6M22 9l-5 6',
  search: 'M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 0 1 0 -13zM15.5 15.5l5 5',
  voiceOn: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  voiceOff: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M4 4l16 16',
  next: 'M5 12h14M13 6l6 6l-6 6',
  back: 'M19 12H5M11 6l-6 6l6 6',
  nextScene: 'M6 5l9 7l-9 7zM19 5v14',
  prevScene: 'M18 5l-9 7l9 7zM5 5v14',
}
const solid = ['play', 'pause']

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill={solid.includes(name) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
