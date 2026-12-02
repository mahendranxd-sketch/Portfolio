import type { PreviewKind } from '../data/collections'

/**
 * Labelled stand-in artwork for projects without a cover yet. The pictogram says what *kind*
 * of piece will go there (browser build, mobile screens, film, 3D scene, identity board) — it
 * never imitates finished work, and the label always reads "placeholder".
 */
type Rect = [number, number, number, number, 'line' | 'fill' | 'accent' | 'soft']

const ART: Record<PreviewKind, Rect[]> = {
  browser: [
    [30, 18, 100, 64, 'line'], [30, 18, 100, 8, 'fill'], [34, 21, 3, 3, 'accent'], [39, 21, 3, 3, 'soft'], [44, 21, 3, 3, 'soft'],
    [38, 32, 44, 6, 'fill'], [38, 41, 34, 3, 'soft'], [38, 47, 28, 3, 'soft'], [38, 55, 14, 6, 'accent'], [88, 32, 34, 30, 'soft'], [38, 68, 84, 8, 'soft'],
  ],
  desktop: [
    [26, 14, 108, 62, 'line'], [32, 20, 96, 50, 'soft'], [40, 28, 40, 6, 'fill'], [40, 38, 30, 3, 'line'], [40, 44, 26, 3, 'line'], [40, 52, 12, 6, 'accent'],
    [88, 28, 32, 34, 'fill'], [74, 76, 12, 8, 'line'], [62, 84, 36, 4, 'line'],
  ],
  mobile: [
    [46, 12, 30, 76, 'line'], [49, 18, 24, 62, 'soft'], [52, 22, 18, 12, 'fill'], [52, 38, 18, 3, 'line'], [52, 44, 14, 3, 'line'], [52, 66, 10, 5, 'accent'],
    [84, 18, 30, 70, 'line'], [87, 24, 24, 58, 'soft'], [90, 28, 18, 22, 'accent'], [90, 54, 16, 3, 'line'], [90, 60, 12, 3, 'line'],
  ],
  video: [
    [24, 16, 112, 62, 'line'], [28, 20, 104, 54, 'soft'], [72, 34, 4, 26, 'accent'], [76, 37, 4, 20, 'accent'], [80, 40, 4, 14, 'accent'], [84, 43, 4, 8, 'accent'],
    [24, 84, 112, 3, 'soft'], [24, 84, 46, 3, 'accent'], [68, 82, 4, 7, 'fill'],
  ],
  scene3d: [
    [20, 80, 120, 2, 'soft'], [30, 74, 100, 2, 'soft'], [44, 68, 72, 2, 'soft'],
    [64, 30, 32, 6, 'fill'], [58, 36, 44, 26, 'soft'], [58, 36, 22, 26, 'line'], [80, 36, 22, 26, 'accent'], [62, 26, 36, 4, 'fill'], [104, 20, 10, 10, 'accent'],
  ],
  brand: [
    [26, 18, 48, 48, 'soft'], [38, 30, 24, 24, 'accent'], [44, 36, 12, 12, 'fill'], [84, 20, 50, 10, 'fill'], [84, 34, 36, 4, 'line'], [84, 42, 42, 4, 'line'],
    [26, 74, 16, 10, 'accent'], [46, 74, 16, 10, 'fill'], [66, 74, 16, 10, 'soft'], [86, 74, 16, 10, 'line'], [106, 74, 28, 10, 'soft'],
  ],
}

const TONES = {
  light: { bg: 'bg-[linear-gradient(160deg,#cdb6e6_0%,#f2c2d0_55%,#f8d2b4_100%)]', line: '#2a1b22', fill: '#fbefda', accent: '#ff692e', soft: '#8a6c9e', label: 'bg-cream/85 text-ink/70' },
  dark: { bg: 'bg-[linear-gradient(160deg,#2b1d33_0%,#3a2438_60%,#40261f_100%)]', line: '#e8cfa8', fill: '#6d5394', accent: '#ff692e', soft: '#5a4256', label: 'bg-[#171015]/80 text-cream/60' },
}

/** `className` positions the root (default `relative`; pass e.g. `absolute inset-0`). */
export default function PlaceholderArt({ kind, label, tone = 'dark', className = 'relative' }: { kind: PreviewKind; label: string; tone?: keyof typeof TONES; className?: string }) {
  const t = TONES[tone]
  return (
    <div className={`overflow-hidden ${t.bg} ${className}`} data-placeholder="visual">
      <svg viewBox="0 0 160 100" shapeRendering="crispEdges" className="absolute inset-0 m-auto h-[78%] w-[78%] transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none" aria-hidden>
        {ART[kind].map(([x, y, w, h, c], i) =>
          c === 'line' ? <rect key={i} x={x + 0.75} y={y + 0.75} width={w - 1.5} height={h - 1.5} fill="none" stroke={t.line} strokeWidth={1.5} /> : <rect key={i} x={x} y={y} width={w} height={h} fill={t[c]} />,
        )}
      </svg>
      <span className={`absolute bottom-2 left-2 rounded-[3px] px-1.5 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.1em] ${t.label}`}>{label}</span>
    </div>
  )
}
