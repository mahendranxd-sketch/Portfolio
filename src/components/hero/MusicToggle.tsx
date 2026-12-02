import { useEffect, useSyncExternalStore } from 'react'
import { backgroundMusic, type MusicState } from '../../audio/backgroundMusic'

/** 9×9 pixel speaker (crisp rects). */
const PixelSpeaker = () => (
  <svg width="15" height="15" viewBox="0 0 9 9" shapeRendering="crispEdges" fill="currentColor" aria-hidden>
    <rect x="0" y="3" width="2" height="3" />
    <rect x="2" y="2" width="1" height="5" />
    <rect x="3" y="1" width="1" height="7" />
    <rect x="4" y="0" width="1" height="9" />
  </svg>
)

const LABEL: Record<MusicState, string> = {
  off: 'Play music',
  loading: 'Loading',
  on: 'Music on',
  error: 'Music unavailable',
}

/**
 * Retro-styled soundtrack toggle (bottom-right of the hero). Off by default; plays only after
 * a click / key press; loops at ~22% volume. Stops and releases the audio when unmounted.
 */
export default function MusicToggle() {
  const state = useSyncExternalStore(backgroundMusic.subscribe, backgroundMusic.getState, () => 'off' as MusicState)
  useEffect(() => () => backgroundMusic.dispose(), [])

  const on = state === 'on'
  return (
    <>
      <button
        type="button"
        onClick={() => void backgroundMusic.toggle()}
        aria-pressed={on}
        aria-label={on ? 'Music on — pause music' : state === 'error' ? 'Music unavailable — retry' : 'Play music'}
        className={`pointer-events-auto inline-flex h-[30px] items-center gap-2 rounded-[6px] border-2 bg-ink/45 px-2.5 font-mono text-[0.66rem] split:h-[34px] split:gap-2.5 split:px-3.5 split:text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-cream backdrop-blur-[3px] transition-colors duration-200 hover:border-primary md:text-[0.8rem] ${
          on ? 'border-primary' : 'border-cream/35'
        }`}
      >
        <span className={on ? 'text-primary' : 'text-cream/85'}>
          <PixelSpeaker />
        </span>
        <span className="flex h-3 w-[13px] items-end gap-[2px]" aria-hidden>
          {[0.55, 1, 0.75].map((h, i) => (
            <span key={i} className={`w-[3px] bg-current ${on ? 'eq-bar text-primary' : 'text-cream/35'}`} style={{ height: `${h * 100}%` }} />
          ))}
        </span>
        {LABEL[state]}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {state === 'error' ? 'The soundtrack could not be played.' : ''}
      </span>
    </>
  )
}
