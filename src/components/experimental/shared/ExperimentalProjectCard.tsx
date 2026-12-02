import { useId, useState } from 'react'
import type { ExperimentalProject } from '../data/collections'
import HoverCorners from '../../ui/HoverCorners'
import CaseStudyReader from './CaseStudyReader'
import PlaceholderArt from './PlaceholderArt'
import { isExternal, onInPageLink } from './navigate'

// On large screens a wide card sets its row's height (16:9); regular and tall previews fill whatever the row gives them.
// A feature card's cover is pre-cropped to exactly 2:1; beside taller copy the frame grows on black (the
// cover's own background) and the image stays whole — contained, never cropped further.
const RATIO = {
  feature: 'aspect-[2/1] bg-black lg:aspect-auto lg:h-full',
  wide: 'aspect-[16/9]',
  regular: 'aspect-[4/3] lg:aspect-auto lg:min-h-[15rem] lg:flex-1',
  tall: 'aspect-[4/3] lg:aspect-auto lg:min-h-[16rem] lg:flex-1',
  ticker: 'aspect-[16/10]',
}
const SPAN = {
  feature: 'sm:col-span-2 lg:col-span-12',
  wide: 'sm:col-span-2 lg:col-span-8',
  regular: 'lg:col-span-4',
  tall: 'lg:col-span-4 lg:row-span-2',
  ticker: 'w-[min(80vw,22rem)] shrink-0 lg:w-[27rem]',
}
const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src)

/**
 * Gallery card: preview (image, muted looping video, or a labelled placeholder), category,
 * title, description, tool tags, and its action — a link (whole card clickable), an inline
 * detail expansion, "Read case study" or "Live preview" (in-page reader overlay, plus the source,
 * live-site and marketplace links). Placeholders say so on the artwork and in the copy.
 * `tabbable={false}`: the visual duplicate in a looping ticker — kept out of the tab order.
 */
export default function ExperimentalProjectCard({
  project,
  category,
  index,
  tabbable = true,
}: {
  project: ExperimentalProject
  category: string
  index: number
  tabbable?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [reading, setReading] = useState(false)
  const detailsId = useId()
  const external = project.href ? isExternal(project.href) : false
  const feature = project.size === 'feature'
  const study = project.caseStudy
  const live = project.livePreview
  const ticker = project.size === 'ticker'
  const tab = tabbable ? undefined : -1
  const textLink =
    'bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-cream/65 transition-[background-size,color] duration-300 hover:bg-[length:100%_1px] hover:text-cream motion-reduce:transition-none'

  const cover = project.cover ? (
    isVideo(project.cover) ? (
      <video src={project.cover} muted loop playsInline autoPlay className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden" />
    ) : (
      <img
        src={project.cover}
        srcSet={project.coverSmall ? `${project.coverSmall} 800w, ${project.cover} 1600w` : undefined}
        sizes={feature ? '(min-width: 1024px) 58vw, 100vw' : undefined}
        alt=""
        loading="lazy"
        className={`absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none ${feature ? 'object-contain' : 'object-cover'}`}
      />
    )
  ) : (
    <PlaceholderArt kind={project.preview} label={`Placeholder · ${String(index + 1).padStart(2, '0')}`} className="absolute inset-0" />
  )

  return (
    <article
      data-reveal={ticker ? undefined : true}
      className={`group relative flex flex-col rounded-[6px] border border-cream/12 bg-[#1d1419] transition-[translate,border-color] duration-300 ease-out hover:-translate-y-[2px] hover:border-cream/30 has-[:focus-visible]:border-cream/30 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${SPAN[project.size]} ${
        feature ? 'lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]' : ''
      }`}
    >
      {study || live ? (
        // The cover opens the case study / live preview too.
        <button
          type="button"
          tabIndex={tab}
          onClick={() => setReading(true)}
          aria-label={live ? `Preview ${project.title} live` : `Read the ${project.title} case study`}
          className={`relative block w-full cursor-view overflow-hidden rounded-t-[5px] border-b border-cream/10 ${feature ? 'lg:rounded-r-none lg:rounded-l-[5px] lg:border-b-0 lg:border-r' : ''} ${RATIO[project.size]}`}
        >
          {cover}
        </button>
      ) : (
        <div className={`relative overflow-hidden rounded-t-[5px] border-b border-cream/10 ${RATIO[project.size]}`}>{cover}</div>
      )}

      <div className={`flex flex-1 flex-col p-4 sm:p-5 ${feature ? 'lg:justify-center lg:p-8 xl:p-10' : ''}`}>
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-primary">{category}</p>
        <h4 className={`mt-1.5 font-display font-bold leading-[1.2] tracking-[-0.01em] text-cream ${feature ? 'text-[1.35rem] lg:text-[clamp(1.4rem,1.9vw,1.9rem)] lg:leading-[1.12]' : 'text-[1.15rem]'}`}>
          {project.title}
        </h4>
        <p className={`mt-2 leading-[1.5] ${project.placeholder ? 'font-mono text-[0.78rem] text-cream/45' : 'text-[0.92rem] text-cream/75'} ${feature ? 'lg:mt-3 lg:text-[0.98rem]' : ''}`}>
          {project.description}
        </p>
        {project.meta && (
          <dl className="mt-4 grid gap-1.5 border-t border-cream/10 pt-4 text-[0.82rem]">
            {project.meta.map((m) => (
              <div key={m.label} className="grid grid-cols-[6.5rem_1fr] gap-2">
                <dt className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-cream/45">{m.label}</dt>
                <dd className="text-cream/80">{m.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Tools">
          {project.tools.length ? (
            project.tools.map((t) => (
              <li key={t} className="rounded-[3px] border border-cream/15 px-2 py-0.5 font-mono text-[0.66rem] uppercase tracking-[0.08em] text-cream/65">
                {t}
              </li>
            ))
          ) : (
            <li className="font-mono text-[0.66rem] uppercase tracking-[0.08em] text-cream/35">Tools · to be added</li>
          )}
        </ul>

        {live ? (
          <div className="relative z-10 mt-auto flex flex-wrap items-center gap-x-4 gap-y-3 pt-5">
            <button
              type="button"
              tabIndex={tab}
              onClick={() => setReading(true)}
              className="btn-sweep flex items-center gap-2 rounded-[4px] bg-primary px-4 py-2.5 font-display text-[0.92rem] font-semibold text-[#1b100c] shadow-[4px_4px_0_0_rgb(0_0_0/.45)] [--sweep:#fbefda]"
            >
              Live preview <span className="btn-arrow" aria-hidden>→</span>
            </button>
            <a href={live.url} tabIndex={tab} target="_blank" rel="noopener noreferrer" className={textLink}>
              Live site ↗
            </a>
            {live.marketplace && (
              <a href={live.marketplace} tabIndex={tab} target="_blank" rel="noopener noreferrer" className={textLink}>
                Marketplace ↗
              </a>
            )}
          </div>
        ) : study ? (
          <div className="relative z-10 mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setReading(true)}
              className="btn-sweep flex items-center gap-2 rounded-[4px] bg-primary px-4 py-2.5 font-display text-[0.92rem] font-semibold text-[#1b100c] shadow-[4px_4px_0_0_rgb(0_0_0/.45)] [--sweep:#fbefda]"
            >
              Read case study <span className="btn-arrow" aria-hidden>→</span>
            </button>
            {project.href && (
              <a href={project.href} target="_blank" rel="noopener noreferrer" className={textLink}>
                View on {study.sourceLabel} ↗
              </a>
            )}
          </div>
        ) : (
          project.href && (
            <a
              href={project.href}
              onClick={onInPageLink}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="mt-4 self-start font-display text-[0.92rem] font-semibold text-cream after:absolute after:inset-0 after:content-[''] group-hover:text-primary"
            >
              View project <span aria-hidden>{external ? '↗' : '→'}</span>
              <span className="sr-only">: {project.title}</span>
            </a>
          )
        )}
        {project.details && (
          <>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={detailsId}
              onClick={() => setOpen((o) => !o)}
              className="relative z-10 mt-4 self-start font-mono text-[0.72rem] uppercase tracking-[0.1em] text-cream/70 hover:text-primary"
            >
              {open ? 'Hide details −' : 'Details +'}
            </button>
            <p id={detailsId} hidden={!open} className="mt-3 text-[0.9rem] leading-[1.55] text-cream/75">
              {project.details}
            </p>
          </>
        )}
      </div>

      <HoverCorners />
      {reading && (study || live) && <CaseStudyReader project={project} onClose={() => setReading(false)} />}
    </article>
  )
}
