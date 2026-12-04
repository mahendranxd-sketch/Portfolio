/**
 * Viewfinder corners: four orange L-brackets that slide in and settle on the corners of the
 * nearest `.group` when it is hovered or holds keyboard focus (styles in index.css,
 * `.frame-corner`). Pair with a light border change on the card instead of an orange outline.
 * `className` positions the frame — default sits on a 1px border.
 */
export default function HoverCorners({ className = 'inset-[-1px]', tone = 'orange' }: { className?: string; tone?: 'orange' | 'white' }) {
  return (
    <span className={`frame-blend pointer-events-none absolute z-20 ${className}`} aria-hidden>
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <span key={c} className={`frame-corner frame-corner-${c} ${tone === 'white' ? 'frame-corner-white' : ''}`} />
      ))}
    </span>
  )
}
