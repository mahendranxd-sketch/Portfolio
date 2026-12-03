/**
 * Experimental Work content — the four collections and their projects. Every word, link and
 * preview path on the page comes from here (and featured.ts).
 *
 * Nothing here is invented: projects are clearly labelled placeholders (`placeholder: true`)
 * until real work is supplied. Replace one by giving it a real title/description, `cover`
 * (path under public/, e.g. '/work/experimental/<file>.jpg' or a .mp4 for video), `href`,
 * `details` and/or a `caseStudy` (panels shown in the in-page reader), and dropping `placeholder`.
 * Real projects so far: Openclaw (Brand Identity) — copy, tools and panels from the published
 * Behance case study; Framer Projects (Folio, Halo, NOFORM, NODAL Agent, Xenon) — copy from the
 * Framer Marketplace listings, covers captured from the live sites.
 */

export type CollectionId = 'framer-projects' | 'landing-page-design' | 'brand-identity' | 'motion-ai-experiments'

/** Pictogram shown on a project's placeholder preview — the kind of asset, not its content. */
export type PreviewKind = 'browser' | 'desktop' | 'mobile' | 'video' | 'scene3d' | 'brand'

export type CategoryIcon = 'cursor' | 'browser' | 'nib' | 'megaphone' | 'cube' | 'play'

/** One image panel of a case study, in reading order (intrinsic size keeps the reader from jumping). */
export interface CaseStudyPage {
  src: string
  w: number
  h: number
}

export interface ExperimentalProject {
  id: string
  title: string
  description: string
  tools: string[]
  preview: PreviewKind
  /** Grid footprint in the editorial gallery. `feature` = full-width card, image beside the copy; `compact` = small card, name + one line (3 per row); `half` = the same card, 2 per row. */
  size: 'feature' | 'wide' | 'regular' | 'tall' | 'compact' | 'half'
  cover?: string
  /** Narrow-screen version of `cover` (800 px wide). */
  coverSmall?: string
  /** Extra facts on feature cards (fields, date …). */
  meta?: { label: string; value: string }[]
  /** Video size, so a reel card keeps its exact ratio. */
  /** `crop`: the clip sits letterboxed in a taller frame — show only its centre band at w:h. */
  media?: { w: number; h: number; crop?: boolean }
  /** A live site played inside the in-page reader ("Preview"), plus where to get it. */
  livePreview?: { url: string; marketplace?: string; /** Overlay kicker, e.g. 'Framer template'. */ label?: string }
  /** Full case study opened in the in-page reader ("Read case study"). */
  /** `source` optional: documents with no public page show just the panels. `kind` names them in the reader (default 'Case study'). */
  caseStudy?: { pages: CaseStudyPage[]; source?: string; sourceLabel?: string; kind?: string }
  /** External or in-page destination. */
  href?: string
  /** Longer copy revealed inline (no route change). */
  details?: string
  placeholder?: boolean
}

export interface Collection {
  id: CollectionId
  number: string
  title: string
  description: string
  icon: CategoryIcon
  /** `orbit`: one large card holding a spinning, draggable 3D ring of projects. */
  layout?: 'grid' | 'orbit' | 'reel'
  projects: ExperimentalProject[]
}

const OPENCLAW_BEHANCE = 'https://www.behance.net/gallery/245134735/Openclaw-Brand-website-Redesign-Case-Study'

export const COLLECTIONS: Collection[] = [
  {
    id: 'framer-projects',
    number: '01',
    title: 'Framer Projects',
    description: 'Websites, Framer templates, interactive experiences and experiments.',
    icon: 'cursor',
    // 2 + 3: Folio and Halo lead on the first row, the rest share the second.
    projects: [
      {
        id: 'folio',
        title: 'Folio',
        description: 'A portfolio template for designers, with case study pages and a CMS-powered journal.',
        tools: [],
        preview: 'browser',
        size: 'half',
        cover: '/work/experimental/folio/thumb.webp',
        coverSmall: '/work/experimental/folio/thumb-640.webp',
        livePreview: { url: 'https://incomplete-fade-596362.framer.app/', marketplace: 'https://www.framer.com/marketplace/templates/folio/' },
      },
      {
        id: 'halo',
        title: 'Halo',
        description: 'An AI SaaS template with glass-inspired visuals, soft gradients and 3D elements.',
        tools: [],
        preview: 'browser',
        size: 'half',
        cover: '/work/experimental/halo/thumb.webp',
        coverSmall: '/work/experimental/halo/thumb-640.webp',
        livePreview: { url: 'https://creative-card-628972.framer.app/', marketplace: 'https://www.framer.com/marketplace/templates/halo-workspace/' },
      },
      {
        id: 'noform',
        title: 'NOFORM',
        description: 'A bold, editorial template for independent creative studios and branding agencies.',
        tools: [],
        preview: 'browser',
        size: 'compact',
        cover: '/work/experimental/noform/thumb.webp',
        coverSmall: '/work/experimental/noform/thumb-640.webp',
        livePreview: { url: 'https://tranquil-day-621736.framer.app/', marketplace: 'https://www.framer.com/marketplace/templates/noform/' },
      },
      {
        id: 'nodal',
        title: 'NODAL Agent',
        description: 'An AI agent platform template with an interactive workflow canvas.',
        tools: [],
        preview: 'browser',
        size: 'compact',
        cover: '/work/experimental/nodal/thumb.webp',
        coverSmall: '/work/experimental/nodal/thumb-640.webp',
        livePreview: { url: 'https://mighty-koala-083214.framer.app/', marketplace: 'https://www.framer.com/marketplace/templates/nodal-agent/' },
      },
      {
        id: 'xenon',
        title: 'Xenon',
        description: 'A 3D product site experiment for a game controller, built with Spline and Framer.',
        tools: [],
        preview: 'browser',
        size: 'compact',
        cover: '/work/experimental/xenon/thumb.webp',
        coverSmall: '/work/experimental/xenon/thumb-640.webp',
        livePreview: { url: 'https://xenonstick.framer.website/', label: 'Spline × Framer experiment' },
      },
    ],
  },
  {
    id: 'landing-page-design',
    number: '02',
    title: 'Landing Page Design',
    description: 'Conceptual landing pages and independent website explorations.',
    icon: 'browser',
    layout: 'orbit',
    // Landing pages from Behance; covers cropped from each project's hero panel.
    projects: [
      {
        id: 'lp-bose',
        title: 'BOSE',
        description: 'Website redesign',
        tools: [],
        preview: 'desktop',
        size: 'compact',
        cover: '/work/experimental/landing/bose-cover.webp',
        href: 'https://www.behance.net/gallery/239453901/BOSE-Website-Redesign',
        caseStudy: { source: 'https://www.behance.net/gallery/239453901/BOSE-Website-Redesign', sourceLabel: 'Behance', pages: [{ src: '/work/experimental/landing/bose-1.webp', w: 1600, h: 1600 }, { src: '/work/experimental/landing/bose-2.webp', w: 1600, h: 4666 }] },
      },
      {
        id: 'lp-hexstat',
        title: 'Hexstat.io',
        description: 'Web design',
        tools: [],
        preview: 'desktop',
        size: 'compact',
        cover: '/work/experimental/landing/hexstat-cover.webp',
        href: 'https://www.behance.net/gallery/239445161/Hexstatio-Web-Design',
        caseStudy: { source: 'https://www.behance.net/gallery/239445161/Hexstatio-Web-Design', sourceLabel: 'Behance', pages: [{ src: '/work/experimental/landing/hexstat-1.webp', w: 1600, h: 1600 }, { src: '/work/experimental/landing/hexstat-2.webp', w: 1600, h: 4497 }] },
      },
      {
        id: 'lp-bitfusion',
        title: 'Bitfusion',
        description: 'Web design',
        tools: [],
        preview: 'desktop',
        size: 'compact',
        cover: '/work/experimental/landing/bitfusion-cover.webp',
        href: 'https://www.behance.net/gallery/239444847/Bitfusion-Web-Design',
        caseStudy: { source: 'https://www.behance.net/gallery/239444847/Bitfusion-Web-Design', sourceLabel: 'Behance', pages: [{ src: '/work/experimental/landing/bitfusion-1.webp', w: 1600, h: 5285 }] },
      },
      {
        id: 'lp-credence',
        title: 'Credence',
        description: 'Web design',
        tools: [],
        preview: 'desktop',
        size: 'compact',
        cover: '/work/experimental/landing/credence-cover.webp',
        href: 'https://www.behance.net/gallery/238743447/Credence-Web-Design',
        caseStudy: { source: 'https://www.behance.net/gallery/238743447/Credence-Web-Design', sourceLabel: 'Behance', pages: [{ src: '/work/experimental/landing/credence-1.webp', w: 1600, h: 1600 }, { src: '/work/experimental/landing/credence-2.webp', w: 1600, h: 3723 }] },
      },
      {
        id: 'lp-nike',
        title: 'NIKE',
        description: 'Redesign · dark theme',
        tools: [],
        preview: 'desktop',
        size: 'compact',
        cover: '/work/experimental/landing/nike-cover.webp',
        href: 'https://www.behance.net/gallery/238673885/NIKE-Redesign-Dark-Theme',
        caseStudy: { source: 'https://www.behance.net/gallery/238673885/NIKE-Redesign-Dark-Theme', sourceLabel: 'Behance', pages: [{ src: '/work/experimental/landing/nike-1.webp', w: 1600, h: 1600 }, { src: '/work/experimental/landing/nike-2.webp', w: 1600, h: 5971 }] },
      },
      {
        id: 'lp-weva',
        title: 'Weva Agency',
        description: 'Web design',
        tools: [],
        preview: 'desktop',
        size: 'compact',
        cover: '/work/experimental/landing/weva-cover.webp',
        href: 'https://www.behance.net/gallery/238488663/Weva-Agency-Web-Design',
        caseStudy: { source: 'https://www.behance.net/gallery/238488663/Weva-Agency-Web-Design', sourceLabel: 'Behance', pages: [{ src: '/work/experimental/landing/weva-1.webp', w: 1600, h: 1600 }, { src: '/work/experimental/landing/weva-2.webp', w: 1600, h: 5706 }] },
      },
      {
        id: 'lp-neuer',
        title: 'Neuer Furnitures',
        description: 'Web design',
        tools: [],
        preview: 'desktop',
        size: 'compact',
        cover: '/work/experimental/landing/neuer-cover.webp',
        href: 'https://www.behance.net/gallery/238327591/Neuer-Furnitures-Web-Design',
        caseStudy: { source: 'https://www.behance.net/gallery/238327591/Neuer-Furnitures-Web-Design', sourceLabel: 'Behance', pages: [{ src: '/work/experimental/landing/neuer-1.webp', w: 1600, h: 1200 }, { src: '/work/experimental/landing/neuer-2.webp', w: 1600, h: 4266 }] },
      },
    ],
  },
  {
    id: 'brand-identity',
    number: '03',
    title: 'Brand Identity',
    description: 'Logo development, visual identities, typography and design systems.',
    icon: 'nib',
    projects: [
      {
        id: 'openclaw',
        title: 'Openclaw — Brand Identity & Website Redesign',
        description:
          'Openclaw is an AI agent designed to execute real actions — from automating workflows to managing system-level tasks. A complete brand identity revamp and landing page redesign to reposition it as a premium, trustworthy AI execution platform.',
        tools: ['Illustrator', 'Photoshop', 'Figma'],
        preview: 'brand',
        size: 'feature',
        cover: '/work/experimental/openclaw/thumb.webp',
        coverSmall: '/work/experimental/openclaw/thumb-800.webp',
        href: OPENCLAW_BEHANCE,
        meta: [
          { label: 'Fields', value: 'Logo Design · Web Design · UI/UX' },
          { label: 'Published', value: 'March 2026' },
        ],
        caseStudy: {
          source: OPENCLAW_BEHANCE,
          sourceLabel: 'Behance',
          pages: Array.from({ length: 9 }, (_, i) => ({ src: `/work/experimental/openclaw/${String(i + 1).padStart(2, '0')}.webp`, w: 1920, h: i === 8 ? 1142 : 1920 })),
        },
      },
    ],
  },
  {
    id: 'motion-ai-experiments',
    number: '04',
    title: 'Motion & AI Experiments',
    description: 'Motion graphics, AI-generated films, cinematic videos and experimental animation.',
    icon: 'play',
    layout: 'reel',
    // Videos from ~/Downloads/PORTFOLIO MOTION VIDEOS; names from the file names.
    projects: [
      { id: 'motion-openai-explainer', title: 'OpenAI Explainer', description: 'Motion piece', tools: [], preview: 'video', size: 'compact', cover: '/work/experimental/motion/openai-explainer.mp4', media: { w: 16, h: 9, crop: true } },
      { id: 'motion-showreel', title: 'Flow Showreel', description: 'Motion piece', tools: [], preview: 'video', size: 'compact', cover: '/work/experimental/motion/showreel.mp4', media: { w: 16, h: 9, crop: true } },
      { id: 'motion-spotify', title: 'Spotify Playlist', description: 'Motion piece', tools: [], preview: 'video', size: 'compact', cover: '/work/experimental/motion/spotify.mp4', media: { w: 720, h: 1280 } },
      { id: 'motion-linkedin', title: 'Glass UI Motion', description: 'Motion piece', tools: [], preview: 'video', size: 'compact', cover: '/work/experimental/motion/linkedin.mp4', media: { w: 640, h: 640 } },
      { id: 'motion-charge', title: 'How Much the Charge', description: 'Motion piece', tools: [], preview: 'video', size: 'compact', cover: '/work/experimental/motion/charge.mp4', media: { w: 640, h: 1138 } },
      { id: 'motion-lets-make-it', title: 'MUEPAY', description: 'Motion piece', tools: [], preview: 'video', size: 'compact', cover: '/work/experimental/motion/lets-make-it.mp4', media: { w: 16, h: 9, crop: true } },
      { id: 'motion-mue-pay', title: 'Motion Ad', description: 'Motion piece', tools: [], preview: 'video', size: 'compact', cover: '/work/experimental/motion/mue-pay.webm', media: { w: 604, h: 632 } },
    ],
  },
]
