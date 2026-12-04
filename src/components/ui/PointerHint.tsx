/**
 * Interaction hints written for a mouse ("drag · hover to slow · click to open") read wrong on a
 * phone. This renders the text as given for hover-capable pointers, and a touch version for the
 * rest: "hover …" parts dropped, click → tap. Switched in CSS (index.css, `.hint-mouse` /
 * `.hint-touch`), so there's no layout flash.
 */
export function forTouch(text: string) {
  const parts = text
    .split(' · ')
    .filter((p) => !/^hover\b/i.test(p.trim()))
    .map((p) => p.replace(/\bClick\b/g, 'Tap').replace(/\bclick\b/g, 'tap'))
  const out = parts.join(' · ')
  return out ? out[0].toUpperCase() + out.slice(1) : ''
}

export default function PointerHint({ text }: { text: string }) {
  const touch = forTouch(text)
  return (
    <>
      <span className="hint-mouse">{text}</span>
      {touch && <span className="hint-touch">{touch}</span>}
    </>
  )
}
