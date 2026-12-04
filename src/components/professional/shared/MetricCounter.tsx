import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { GUTTER } from './ui'
import type { Company, Metric } from '../companies'

gsap.registerPlugin(ScrollTrigger)

/** `14` / `98%` / `1.5x` → number + suffix. `XX` placeholders don't parse and are never animated. */
const parse = (value: string) => {
  const m = /^(\d+(?:\.\d+)?)(.*)$/.exec(value)
  return m ? { to: Number(m[1]), decimals: m[1].split('.')[1]?.length ?? 0, suffix: m[2] } : null
}

/** Hairline layout per count: four → 2×2 then a row of four; three → stacked on phones, a row of three from tablet up. */
const FOUR =
  'border-cream/12 py-5 split:py-[calc(26*var(--px))] max-xl:[&:nth-child(n+3)]:border-t odd:pr-4 even:border-l even:pl-4 split:odd:pr-[calc(24*var(--px))] split:even:pl-[calc(28*var(--px))] xl:border-l xl:px-[calc(28*var(--px))] xl:first:border-l-0 xl:first:pl-0'
const THREE =
  'border-cream/12 py-5 split:py-[calc(26*var(--px))] max-sm:[&:not(:first-child)]:border-t sm:border-l sm:px-4 sm:first:border-l-0 sm:first:pl-0 split:px-[calc(28*var(--px))] split:first:pl-0'

function Figure({ metric, index, three }: { metric: Metric; index: number; three: boolean }) {
  const placeholder = metric.value.includes('XX')
  return (
    <li data-reveal className={three ? THREE : FOUR}>
      <p className="font-display text-[2.9rem] font-bold leading-none tracking-[-0.035em] text-primary split:text-[calc(64*var(--px))]" data-placeholder={placeholder || undefined}>
        {/* Animated digits are hidden from assistive tech; the final value is always in the sr-only copy. */}
        <span aria-hidden data-count={placeholder ? undefined : index}>
          {metric.value}
        </span>
        <span className="sr-only">{metric.value}</span>
      </p>
      <p className="mt-3 max-w-[14em] font-display text-[0.98rem] font-semibold leading-[1.3] text-cream/90 split:mt-[calc(12*var(--px))] split:text-[calc(18*var(--px))]">{metric.label}</p>
      <span className="mt-3 block h-[2px] w-6 bg-cream/35 split:mt-[calc(14*var(--px))] split:w-[calc(28*var(--px))]" aria-hidden />
    </li>
  )
}

/**
 * Impact strip: four large figures on hairlines — no cards. Real values count up from zero when
 * the strip enters the viewport (staggered, once per visit to the company's section);
 * `XX` placeholders stay as they are. Reduced motion shows final values immediately.
 */
export default function MetricCounter({ company }: { company: Company }) {
  const list = useRef<HTMLUListElement>(null)
  const { metrics } = company.impact
  const three = metrics.length === 3

  useLayoutEffect(() => {
    const root = list.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const targets = [...root.querySelectorAll<HTMLElement>('[data-count]')]
      .map((el) => ({ el, i: Number(el.dataset.count), parsed: parse(metrics[Number(el.dataset.count)].value)! }))
      .filter((t) => t.parsed)
    if (!targets.length) return
    const show = (el: HTMLElement, n: number, { decimals, suffix }: { decimals: number; suffix: string }) => {
      el.textContent = n.toFixed(decimals) + suffix
    }
    const ctx = gsap.context(() => {
      targets.forEach(({ el, parsed }) => show(el, 0, parsed))
      ScrollTrigger.create({
        trigger: root,
        start: 'top 88%',
        once: true,
        onEnter: () =>
          targets.forEach(({ el, parsed, i }) => {
            const state = { n: 0 }
            gsap.to(state, { n: parsed.to, duration: 1.4, delay: 0.15 + i * 0.12, ease: 'power3.out', onUpdate: () => show(el, state.n, parsed) })
          }),
      })
    }, root)
    return () => {
      ctx.revert()
      // Unmounted mid-count (company switch): leave the final value in place.
      targets.forEach(({ el, i }) => (el.textContent = metrics[i].value))
    }
  }, [metrics])

  return (
    <div className={GUTTER}>
      <ul ref={list} className={`grid border-b border-cream/12 ${three ? 'sm:grid-cols-3' : 'grid-cols-2 xl:grid-cols-4'}`} aria-label="Impact metrics">
        {metrics.map((m, i) => (
          <Figure key={m.label} metric={m} index={i} three={three} />
        ))}
      </ul>
      {company.impact.note && (
        <p className="mt-3 font-mono text-[0.66rem] uppercase leading-[1.6] tracking-[0.1em] text-cream/45 split:mt-[calc(14*var(--px))] split:text-[calc(11.5*var(--px))]">
          <span aria-hidden className="text-primary">* </span>
          {company.impact.note}
        </p>
      )}
    </div>
  )
}
