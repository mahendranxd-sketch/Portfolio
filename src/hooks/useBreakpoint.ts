import { useSyncExternalStore } from 'react'

export type Breakpoint = 'mobile' | 'tablet' | 'desktop'

// 'mobile' = stacked layout (phones + portrait tablets); mirrors the `split` variant in index.css.
function read(): Breakpoint {
  const w = window.innerWidth
  if (w < 768 || w / window.innerHeight < 1.2) return 'mobile'
  if (w < 1280) return 'tablet'
  return 'desktop'
}

function subscribe(onChange: () => void) {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

export function useBreakpoint() {
  return useSyncExternalStore(subscribe, read, () => 'desktop' as Breakpoint)
}
