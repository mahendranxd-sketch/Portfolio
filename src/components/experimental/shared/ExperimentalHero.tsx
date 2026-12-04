import { useRef } from 'react'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'
import { useReveal } from '../../../hooks/useReveal'
import HeroNav from '../../hero/HeroNav'
import CatCharacter from '../characters/CatCharacter'
import MahiCharacter from '../characters/MahiCharacter'
import { useMahiStateMachine } from '../characters/MahiStateMachine'
import { FEATURED } from '../data/featured'
import DreamworldBackground from './DreamworldBackground'
import FeaturedCarousel from './FeaturedCarousel'
import PathSwitchCard from '../../ui/PathSwitch'

const FolderIcon = () => (
  <svg viewBox="0 0 26 22" className="h-[1.15em] w-auto" aria-hidden>
    <path d="M1 3a2 2 0 0 1 2-2h6l3 3h11a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2Z" fill="#c8501c" />
    <path d="M1 8a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2Z" fill="#ff8a4c" />
  </svg>
)

/** Display length per source pixel for Mahi (~150 px tall at 1024 → ~230 px at 1920); the cat shares his scale. */
const MAHI_SCALE = 'clamp(0.3px, calc(0.0264vw + 0.05px), 0.5px)'
const CAT_SCALE = `calc(${MAHI_SCALE} * 0.75)`

/**
 * Experimental Work hero — copy left, featured-work card right, the dreamworld behind. Mahi
 * (3/4 back, gazing into the world, glancing back now and then) and the sleeping cat stand on a
 * floating island that the 3D scene places under their DOM anchor.
 */
export default function ExperimentalHero() {
  const root = useRef<HTMLElement>(null)
  const stand = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const mahi = useMahiStateMachine({ view: 'three-quarter-back', autoLook: true, enabled: !reduced })
  useReveal(root)

  return (
    <section ref={root} aria-labelledby="xw-title" className="relative isolate overflow-hidden lg:min-h-[100svh]">
      <DreamworldBackground anchor={stand} className="absolute inset-x-0 top-0 -z-10 h-[100svh] lg:h-full" />
      <HeroNav active="Work" page={{ home: '/', work: '/work/independent' }} />

      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-10 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(380px,470px)] lg:gap-14 lg:px-[5vw] lg:pb-14 lg:pt-[clamp(1rem,3vh,2.5rem)] xl:grid-cols-[minmax(0,1fr)_minmax(420px,500px)]">
        <div className="flex flex-col">
          <p className="flex items-center gap-2.5 font-mono text-[0.8rem] uppercase tracking-[0.1em] text-cream/90" data-reveal>
            <FolderIcon /> Experimental work
          </p>
          <h1 id="xw-title" data-reveal-split className="mt-3 font-display text-[clamp(2.6rem,5.2vw,4.6rem)] font-bold leading-[1] tracking-[-0.035em] text-cream">
            Beyond the brief<span className="text-primary">.</span>
          </h1>
          <span className="mt-4 block h-[6px] w-24 bg-primary" data-reveal aria-hidden />
          <p className="mt-6 max-w-[30rem] text-[1.02rem] leading-[1.6] text-cream/85 lg:text-[clamp(1rem,1.15vw,1.15rem)]" data-reveal>
            A space for independent explorations, visual experiments and creative projects — from Framer builds and brand systems to motion, 3D and AI films.
          </p>

          {/* The characters' ground: the 3D foreground island is placed under this box (no reveal
              transform here — it would shift the measured ground). */}
          <div ref={stand} className="mt-10 flex items-end gap-[clamp(0.6rem,1.6vw,1.6rem)] self-start pl-[clamp(0.5rem,4vw,4rem)] pr-6 lg:mt-auto lg:pt-10">
            <MahiCharacter view={mahi.view} animate={!reduced} scale={MAHI_SCALE} />
            <CatCharacter pose="sleep" animate={!reduced} scale={CAT_SCALE} className="mb-[2px]" />
          </div>
        </div>

        <div className="flex w-full flex-col max-lg:max-w-[34rem] max-lg:justify-self-center lg:self-center" data-reveal>
          <PathSwitchCard
            href="/work/professional"
            kicker="Switch path"
            title="See my professional works"
            label="Professional Work"
            preview="/work/professional/rocketium/websites/compare/thumb-640.webp"
            className="mb-5 lg:self-end"
          />
          <FeaturedCarousel projects={FEATURED} />
        </div>
      </div>
    </section>
  )
}
