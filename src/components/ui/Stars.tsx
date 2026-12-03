import { useMemo } from 'react'

/** A few faint twinkling stars, laid out once (white on dark pages, black on light ones). `count` scales with the area they cover. */
export default function Stars({ count = 46, tone = 'light' }: { count?: number; tone?: 'light' | 'dark' }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (n: number) => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1
        return { x: r(1) * 100, y: r(2) * 100, s: r(3) < 0.15 ? 2 : 1, d: 2.5 + r(4) * 4, o: 0.25 + r(5) * 0.55, delay: -r(6) * 6 }
      }),
    [count],
  )
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      {stars.map((s, i) => (
        <span
          key={i}
          className={`orbit-star absolute rounded-full ${tone === 'dark' ? 'bg-black' : 'bg-white'}`}
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, opacity: s.o, animationDuration: `${s.d}s`, animationDelay: `${s.delay}s` }}
        />
      ))}
    </span>
  )
}
