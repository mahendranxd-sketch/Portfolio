import { useCallback, useEffect, useRef, useState } from 'react'
import { MAHI_VIEWS, type MahiView } from './MahiRig'

/**
 * Mahi's behaviour states. `available: false` = the state exists in the machine but its artwork
 * hasn't been supplied; requesting it keeps him on the approved idle (and reports `blocked`)
 * instead of faking the pose with stretched or mirrored art.
 */
export type MahiStateName = 'idle' | 'lookAround' | 'walk' | 'seated' | 'typing' | 'standToSit'

export const MAHI_STATES: Record<MahiStateName, { label: string; available: boolean; needs?: string }> = {
  idle: { label: 'Idle (breathing)', available: true },
  lookAround: { label: 'Looking around', available: true },
  walk: { label: 'Walking', available: false, needs: 'Walk cycle: 6–8 side-view frames (plus 3/4 views if he walks diagonally), same scale and rendering as the five-view sheet.' },
  seated: { label: 'Seated with laptop', available: false, needs: 'Seated-with-laptop pose: side and 3/4-front views.' },
  typing: { label: 'Typing', available: false, needs: 'Typing loop: 3–4 frames of the seated pose, hands on the keys.' },
  standToSit: { label: 'Stand ↔ sit', available: false, needs: 'Transition: 3–4 in-between frames from standing to seated.' },
}

export type MahiEvent = { type: 'FACE'; view: MahiView } | { type: 'IDLE' } | { type: 'LOOK_AROUND' } | { type: 'WALK' } | { type: 'SIT' } | { type: 'TYPE' }

const STEP_MS = 260
const GLANCE_MS = 1700

/**
 * Drives which approved view is showing. LOOK_AROUND turns through the real in-between views
 * toward 3/4-front, holds a glance, and turns back. `autoLook` repeats it every ~7–13 s while
 * idle and `enabled` (on screen, motion allowed).
 */
export function useMahiStateMachine({ view: initial = 'three-quarter-back' as MahiView, autoLook = false, enabled = true } = {}) {
  const [state, setState] = useState<MahiStateName>('idle')
  const [view, setView] = useState<MahiView>(initial)
  const [blocked, setBlocked] = useState<MahiStateName | null>(null)
  const base = useRef<MahiView>(initial)
  const timers = useRef<number[]>([])
  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const lookAround = useCallback(() => {
    clear()
    const from = base.current
    const i = MAHI_VIEWS.indexOf(from)
    const target = MAHI_VIEWS.indexOf('three-quarter-front')
    const step = target < i ? -1 : 1
    const out: MahiView[] = []
    for (let k = i + step; step < 0 ? k >= target : k <= target; k += step) out.push(MAHI_VIEWS[k])
    if (!out.length) out.push('side') // already facing 3/4-front: glance sideways instead
    const back = [...out].reverse().slice(1).concat(from)
    setState('lookAround')
    let t = 0
    for (const v of out) timers.current.push(window.setTimeout(() => setView(v), (t += STEP_MS)))
    t += GLANCE_MS
    for (const v of back) timers.current.push(window.setTimeout(() => setView(v), (t += STEP_MS)))
    timers.current.push(window.setTimeout(() => setState('idle'), t + STEP_MS))
  }, [clear])

  const send = useCallback(
    (e: MahiEvent) => {
      if (e.type === 'FACE') {
        clear()
        base.current = e.view
        setView(e.view)
        setState('idle')
        setBlocked(null)
      } else if (e.type === 'IDLE') {
        clear()
        setView(base.current)
        setState('idle')
        setBlocked(null)
      } else if (e.type === 'LOOK_AROUND') {
        setBlocked(null)
        lookAround()
      } else {
        const want = ({ WALK: 'walk', SIT: 'seated', TYPE: 'typing' } as const)[e.type]
        setBlocked(want)
        if (import.meta.env.DEV) console.info(`[Mahi] "${want}" needs artwork — ${MAHI_STATES[want].needs}`)
      }
    },
    [clear, lookAround],
  )

  useEffect(() => {
    if (!enabled) {
      clear()
      setView(base.current)
      setState('idle')
      return
    }
    if (!autoLook || state !== 'idle') return
    const id = window.setTimeout(() => send({ type: 'LOOK_AROUND' }), 7000 + Math.random() * 6000)
    return () => clearTimeout(id)
  }, [autoLook, enabled, state, send, clear])

  useEffect(() => clear, [clear])

  return { state, view, blocked, send }
}
