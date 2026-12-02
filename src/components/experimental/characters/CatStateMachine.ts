import { useCallback, useState } from 'react'
import type { CatPose } from './CatRig'

/** Cat states — one per approved pose. All four have artwork; walk is a single key pose. */
export const CAT_STATES: Record<CatPose, { label: string; note?: string }> = {
  sleep: { label: 'Sleep', note: 'Breathing + live Z’s.' },
  sit: { label: 'Sit' },
  walk: { label: 'Walk', note: 'Key pose only — a walk cycle needs 4–6 frames.' },
  stretch: { label: 'Stretch' },
}

export type CatEvent = { type: 'SLEEP' } | { type: 'SIT' } | { type: 'WALK' } | { type: 'STRETCH' }

const POSE_OF: Record<CatEvent['type'], CatPose> = { SLEEP: 'sleep', SIT: 'sit', WALK: 'walk', STRETCH: 'stretch' }

/** Independently controllable cat: `send({ type: 'SIT' })` etc. */
export function useCatStateMachine(initial: CatPose = 'sleep') {
  const [pose, setPose] = useState<CatPose>(initial)
  const send = useCallback((e: CatEvent) => setPose(POSE_OF[e.type]), [])
  return { pose, send }
}
