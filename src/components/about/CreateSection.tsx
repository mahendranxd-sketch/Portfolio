import type { ReactNode } from 'react'
import { Divider, SectionHead } from './shared'

/** Chunky flat icons (orange / violet, ink outlines) that sit on the glowing plinths. */
const ART: Record<string, ReactNode> = {
  design: (
    <svg viewBox="0 0 96 80" aria-hidden>
      <rect x="6" y="8" width="76" height="58" rx="6" fill="#6f4fc9" stroke="#1a1014" strokeWidth="4" />
      <rect x="6" y="8" width="76" height="13" rx="6" fill="#8d6ff0" stroke="#1a1014" strokeWidth="4" />
      <circle cx="16" cy="14.5" r="2.4" fill="#ff8a5a" />
      <circle cx="24" cy="14.5" r="2.4" fill="#ffd28a" />
      <rect x="16" y="28" width="56" height="30" rx="2" fill="#2a1d4a" />
      <path d="M18 56l16-17 11 11 8-7 17 13z" fill="#b59cff" />
      <circle cx="58" cy="35" r="4.5" fill="#ffd28a" />
      <path d="M66 46l20 9-8 3-3 8z" fill="#fbefda" stroke="#1a1014" strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  ),
  motion: (
    <svg viewBox="0 0 96 80" aria-hidden>
      <rect x="12" y="30" width="70" height="44" rx="5" fill="#3a2a52" stroke="#1a1014" strokeWidth="4" />
      <path d="M10 18l68-12 3 14-68 12z" fill="#fbefda" stroke="#1a1014" strokeWidth="4" strokeLinejoin="round" />
      <path d="M24 16l8 13M40 13l8 13M56 10l8 13" stroke="#1a1014" strokeWidth="5" />
      <path d="M40 41v22l18-11z" fill="#ff692e" />
    </svg>
  ),
  web: (
    <svg viewBox="0 0 96 80" aria-hidden>
      <rect x="8" y="8" width="80" height="62" rx="6" fill="#3b2a5c" stroke="#1a1014" strokeWidth="4" />
      <rect x="8" y="8" width="80" height="13" rx="6" fill="#8d6ff0" stroke="#1a1014" strokeWidth="4" />
      <circle cx="18" cy="14.5" r="2.4" fill="#ff8a5a" />
      <circle cx="26" cy="14.5" r="2.4" fill="#ffd28a" />
      <path d="M36 34l-10 11 10 11M60 34l10 11-10 11M52 31l-8 28" fill="none" stroke="#ffb07a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  three: (
    <svg viewBox="0 0 96 80" aria-hidden>
      <g fill="none" stroke="#ff8a3d" strokeWidth="3.5" strokeLinejoin="round">
        <path d="M48 6l34 17v36L48 76 14 59V23z" />
        <path d="M14 23l34 17 34-17M48 40v36" />
        <path d="M48 6v34M14 59l34-19 34 19" strokeOpacity=".35" />
      </g>
    </svg>
  ),
  ai: (
    <svg viewBox="0 0 96 80" aria-hidden>
      <g stroke="#ffb02e" strokeWidth="4.5" strokeLinecap="round">
        <path d="M30 6v10M42 6v10M54 6v10M66 6v10M30 64v10M42 64v10M54 64v10M66 64v10M10 26h10M10 40h10M10 54h10M76 26h10M76 40h10M76 54h10" />
      </g>
      <rect x="20" y="16" width="56" height="48" rx="7" fill="#4a2f72" stroke="#1a1014" strokeWidth="4" />
      <text x="48" y="50" textAnchor="middle" fontFamily="'Space Grotesk', sans-serif" fontWeight="700" fontSize="24" fill="#fbefda">AI</text>
    </svg>
  ),
}

const Glyph = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
)

const CRAFTS = [
  { id: 'design', title: 'Design', line: 'Brand, product, campaigns', glyph: 'M3 3h11v11H3zM11 11l6 6M8 6h3' },
  { id: 'motion', title: 'Motion', line: 'Visual stories in motion', glyph: 'M5 3.5v13L16 10z' },
  { id: 'web', title: 'Web & App', line: 'Build and ship experiences', glyph: 'M7 5L2 10l5 5M13 5l5 5-5 5' },
  { id: 'three', title: '3D Scenes', line: 'Create immersive visuals', glyph: 'M10 2l7 4v8l-7 4-7-4V6zM3 6l7 4 7-4M10 10v8' },
  { id: 'ai', title: 'AI Workflows', line: 'Ideate, generate and refine', glyph: 'M10 2v3M10 15v3M2 10h3M15 10h3M5 5l2 2M13 13l2 2M15 5l-2 2M7 13l-2 2' },
]

/** 02 — What I create: five crafts, each an icon floating over a glowing plinth. */
export default function CreateSection() {
  return (
    <section aria-labelledby="create-title" className="px-5 md:px-[5.5vw]">
      <Divider />
      <SectionHead
        id="create-title"
        index="02"
        kicker="What I create"
        title={
          <>
            A wider creative playground <span className="text-primary">with AI.</span>
          </>
        }
      >
        AI has expanded my creative playground. From visual design and motion to websites, apps and 3D scenes, I enjoy experimenting with new tools, while understanding the fundamentals behind what I’m building — and creating results that feel{' '}
        <span className="text-primary">intentionally designed</span>, not just AI-generated.
      </SectionHead>

      <ul className="mx-auto mt-14 flex max-w-[1240px] flex-wrap justify-center gap-y-12 lg:mt-20">
        {CRAFTS.map((c, i) => (
          <li key={c.id} data-reveal className="craft group flex w-1/2 flex-col items-center px-2 text-center sm:w-1/3 lg:w-1/5">
            <div className="relative h-[150px] w-[170px] max-w-full">
              <span className="craft-plinth" aria-hidden />
              <span className="craft-art absolute left-1/2 top-[6px] w-[104px] -translate-x-1/2" style={{ animationDelay: `${-i * 0.7}s` }}>
                {ART[c.id]}
              </span>
            </div>
            <h3 className="mt-5 flex items-center gap-2 font-display text-[1.1rem] font-semibold text-cream">
              <span className="text-primary">
                <Glyph d={c.glyph} />
              </span>
              {c.title}
            </h3>
            <p className="mt-1.5 max-w-[12rem] text-[0.92rem] leading-snug text-cream/60">{c.line}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
