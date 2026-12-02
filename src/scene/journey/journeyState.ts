/**
 * Shared, non-React state between the DOM scroll timeline (GSAP ScrollTrigger) and the
 * R3F scene. Plain mutable object: scrubbing must not trigger React re-renders.
 */
export const journey = {
  /** 0 → 1 across the pinned hero scroll. 0 is the approved static hero. */
  progress: 0,
  /** 0 → 1 after the escape: Mahi turns to the path cards, camera reveals them (TASK 05). */
  select: 0,
  /** CRT boot intro: Mahi materialises 0 → 1 (stepped). */
  bootReveal: 1,
  /** Whether the scroll journey is active (false under reduced motion). */
  enabled: false,
  /** Set by the canvas so DOM-side updates can request a frame (frameloop="demand"). */
  invalidate: () => {},
}
