/**
 * Background soundtrack (public/audio/portfolio-game.mp3 — supplied by Mahendran).
 *
 * Module-level singleton: one HTMLAudioElement for the page's lifetime, so React renders and
 * scroll updates can never recreate or restart it. Nothing loads or plays until the visitor
 * explicitly presses the toggle (no autoplay). UI state is derived from the element's own
 * events, so the button always reflects real playback.
 */
export type MusicState = 'off' | 'loading' | 'on' | 'error'

const SRC = '/audio/portfolio-game.mp3'
const VOLUME = 0.22

let audio: HTMLAudioElement | null = null
let state: MusicState = 'off'
const listeners = new Set<() => void>()

function setState(next: MusicState) {
  if (next === state) return
  state = next
  listeners.forEach((l) => l())
}

function element() {
  if (audio) return audio
  const a = new Audio()
  a.preload = 'auto'
  a.loop = true
  a.volume = VOLUME
  a.addEventListener('playing', () => setState('on'))
  a.addEventListener('pause', () => setState('off'))
  a.addEventListener('waiting', () => !a.paused && setState('loading'))
  a.addEventListener('error', () => setState('error'))
  a.src = SRC
  audio = a
  return a
}

export const backgroundMusic = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
  getState: () => state,
  /** Must be called from a user gesture (click / key press). */
  async toggle() {
    if (state === 'error') backgroundMusic.dispose() // retry with a fresh element
    const a = element()
    if (!a.paused) {
      a.pause()
      return
    }
    setState('loading')
    try {
      await a.play()
    } catch {
      // Autoplay policy refusal or decode/network failure: fall back to a truthful state.
      setState(a.error ? 'error' : 'off')
    }
  },
  /** Leaving the homepage: stop and release the media resource. */
  dispose() {
    if (!audio) return
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    audio = null
    setState('off')
  },
}

// Dev-only handle for automated playback checks.
if (import.meta.env.DEV) Object.assign(window, { __music: () => audio })
