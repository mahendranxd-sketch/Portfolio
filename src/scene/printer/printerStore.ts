import gsap from 'gsap'
import { journey } from '../journey/journeyState'

/**
 * Shared, non-React state between the 3D receipt printer on the desk and its HTML button/dialog.
 * `feed` 0 → 1 pushes paper out of the slot (stepped, like a thermal printer).
 */
export const printerStore = {
  feed: 0,
  /** The HTML button the scene keeps positioned over the printer (set by <PrintResumeButton/>). */
  anchor: null as HTMLElement | null,
  /** Fallback chip shown when the printer is framed out of view (phones). */
  fallback: null as HTMLElement | null,
  /** Whether the button may be shown (false once the scroll journey moves the camera). */
  visible: true,
  /** Cursor gravity 0 → 1 (1 = snapped onto the printer) and which side it's on (-1 … 1). */
  attract: 0,
  lean: 0,
  tween: null as gsap.core.Tween | null,
}

const redraw = () => journey.invalidate()

/** Feed paper out of the desk printer. */
export function feedPaper(duration = 1.6) {
  printerStore.tween?.kill()
  printerStore.tween = gsap.to(printerStore, { feed: 1, duration, ease: 'steps(14)', onUpdate: redraw })
}

/** Tear off / pull the paper back to the idle stub. */
export function resetPaper() {
  printerStore.tween?.kill()
  printerStore.tween = gsap.to(printerStore, { feed: 0, duration: 0.45, ease: 'power2.in', onUpdate: redraw })
}
