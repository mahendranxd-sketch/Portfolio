import { useEffect, useState } from 'react'

/**
 * Canvas textures (terminal, book spines, signs) rasterise text once, so the webfont must be
 * loaded first or the fallback font gets baked in. Resolves after `timeoutMs` regardless.
 */
export function useFontsReady(fonts: string[], timeoutMs = 2000) {
  const [ready, setReady] = useState(false)
  const key = fonts.join('|')
  useEffect(() => {
    let alive = true
    const done = () => alive && setReady(true)
    const timer = window.setTimeout(done, timeoutMs)
    Promise.all(key.split('|').map((f) => document.fonts.load(f)))
      .catch(() => undefined)
      .then(done)
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [key, timeoutMs])
  return ready
}
