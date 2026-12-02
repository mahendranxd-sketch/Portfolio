import type { PreviewKind } from '../companies'

/**
 * Pixel pictograms for empty project frames — they say what *kind* of asset will go there
 * (website, e-book, video…), never what the asset looks like. Drawn on a 32×20 grid.
 */
type R = [number, number, number, number, 'a' | 'b' | 'c' | 'd']
const C = { a: '#e8cfa8', b: '#ff692e', c: '#7a5a44', d: '#4a3428' }

const GLYPHS: Record<PreviewKind, R[]> = {
  layout: [[4, 3, 24, 3, 'c'], [4, 8, 11, 9, 'd'], [6, 13, 3, 2, 'b'], [17, 8, 11, 2, 'a'], [17, 11, 9, 1, 'c'], [17, 13, 11, 1, 'c'], [17, 15, 6, 1, 'c']],
  image: [[4, 3, 24, 14, 'd'], [22, 5, 3, 3, 'b'], [6, 14, 20, 2, 'c'], [9, 11, 5, 3, 'c'], [11, 9, 2, 2, 'c'], [17, 12, 6, 2, 'a'], [19, 10, 2, 2, 'a']],
  ad: [[3, 5, 26, 10, 'd'], [5, 7, 12, 2, 'a'], [5, 10, 8, 1, 'c'], [5, 12, 6, 2, 'b'], [20, 7, 7, 6, 'c']],
  post: [[9, 2, 14, 16, 'd'], [10, 3, 3, 2, 'b'], [14, 3, 6, 1, 'c'], [10, 6, 12, 8, 'c'], [10, 15, 9, 1, 'a'], [10, 17, 6, 1, 'c']],
  video: [[4, 3, 24, 13, 'd'], [14, 6, 2, 7, 'b'], [16, 7, 2, 5, 'b'], [18, 8, 2, 3, 'b'], [4, 17, 24, 1, 'c'], [4, 17, 11, 1, 'b']],
  book: [[5, 4, 11, 13, 'a'], [16, 4, 11, 13, 'a'], [15, 4, 2, 14, 'c'], [7, 7, 7, 1, 'c'], [7, 9, 7, 1, 'c'], [7, 11, 5, 1, 'c'], [18, 7, 7, 1, 'c'], [18, 9, 7, 1, 'c'], [18, 11, 5, 1, 'c']],
  doc: [[9, 2, 14, 16, 'a'], [11, 4, 6, 2, 'b'], [11, 8, 10, 1, 'c'], [11, 10, 10, 1, 'c'], [11, 12, 8, 1, 'c'], [11, 14, 10, 1, 'c']],
  chart: [[5, 3, 22, 14, 'd'], [8, 11, 3, 4, 'b'], [12, 8, 3, 7, 'a'], [16, 6, 3, 9, 'b'], [21, 6, 4, 4, 'c'], [21, 11, 4, 1, 'c'], [21, 13, 3, 1, 'c']],
  brochure: [[4, 3, 8, 14, 'a'], [12, 3, 8, 14, 'c'], [20, 3, 8, 14, 'a'], [6, 6, 4, 3, 'b'], [6, 11, 4, 1, 'c'], [14, 6, 4, 1, 'a'], [22, 6, 4, 4, 'c']],
}

export default function PreviewGlyph({ kind, className = '' }: { kind: PreviewKind; className?: string }) {
  return (
    <svg viewBox="0 0 32 20" shapeRendering="crispEdges" className={className} aria-hidden>
      {GLYPHS[kind].map(([x, y, w, h, c], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={C[c]} />
      ))}
    </svg>
  )
}
