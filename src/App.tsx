import { lazy, Suspense } from 'react'
import LatticeLoader from './components/ui/LatticeLoader'
import Hero from './components/hero/Hero'
import PathCard from './components/selection/PathCard'
import { WORK_PATHS } from './components/selection/paths'

// Separate chunks: the homepage never loads either work page, the dreamworld or the sprite tooling.
const ProfessionalWorkPage = lazy(() => import('./components/professional/ProfessionalWorkPage'))
const ExperimentalWorkPage = lazy(() => import('./components/experimental/ExperimentalWorkPage'))
const AboutPage = lazy(() => import('./components/about/AboutPage'))
const CharacterPreviewPage = lazy(() => import('./components/experimental/characters/CharacterPreviewPage'))

/** Minimal pathname routing (no router dependency yet). */
function currentPath() {
  const pathname = window.location.pathname.replace(/\/+$/, '')
  return { pathname, path: WORK_PATHS.find((p) => p.href === pathname) }
}

const PageFallback = ({ label = 'Loading' }: { label?: string }) => (
  <div className="grid min-h-svh place-items-center bg-[#171015]">
    <LatticeLoader label={label} />
  </div>
)

export default function App() {
  const { pathname, path } = currentPath()
  if (path?.id === 'professional')
    return (
      <Suspense fallback={<PageFallback label="Loading Professional Work" />}>
        <ProfessionalWorkPage />
      </Suspense>
    )
  if (path?.id === 'independent')
    return (
      <Suspense fallback={<PageFallback label="Loading Independent Work" />}>
        <ExperimentalWorkPage />
      </Suspense>
    )
  if (pathname === '/about')
    return (
      <Suspense fallback={<PageFallback label="Loading About Me" />}>
        <AboutPage />
      </Suspense>
    )
  if (pathname === '/dev/characters')
    return (
      <Suspense fallback={<PageFallback />}>
        <CharacterPreviewPage />
      </Suspense>
    )

  return (
    <main>
      <Hero />
      {/* The pinned hero ends on the two path cards — the end of the homepage.
          Reduced motion has no scroll journey, so (only then) the paths are offered right below. */}
      <section id="work" aria-label="Choose a path" className="hidden bg-night px-5 md:px-[6vw] motion-reduce:block">
        <div id="choose" className="py-20">
          <h2 className="font-display text-[clamp(2rem,4vw,3rem)] font-semibold tracking-[-0.02em] text-cream">Choose your journey</h2>
          <div className="mt-10 flex flex-wrap gap-8">
            {WORK_PATHS.map((p, i) => (
              <PathCard key={p.id} path={p} index={i} />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
