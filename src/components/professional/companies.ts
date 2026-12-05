import type { Story, StoryImage } from './caseStudyStory'
import { TRACKPILOTS_COVER, TRACKPILOTS_SOURCE, TRACKPILOTS_STORY } from './quickapp/trackpilots'

/**
 * Professional Work content — every word, metric and project on the page lives here; the
 * components in `shared/` and the per-company folders only lay it out.
 *
 * Nothing here is invented. Metric values are verified figures or `XX` placeholders, unknown copy is `TBA`, project lists are empty (→ placeholder cards),
 * and metric labels / role wording are editable template copy to be replaced with verified detail.
 *
 * Adding real work: push `{ title, thumbnail: '/work/<company>/<file>', objective, goal, impact }`
 * into a category's `projects`. Thumbnails go in `public/work/<company>/`.
 */

export type CompanyId = 'rocketium' | 'kissflow' | 'quickapp-studio'

/** Copy that hasn't been supplied yet — rendered muted, never presented as real content. */
export const TBA = 'To be added'
export const isPlaceholder = (text: string) => text === TBA || text.includes('XX')

export interface Metric {
  /** Display value. `XX` until a verified figure is supplied; real numbers count up. */
  value: string
  label: string
}

export interface RoleRow {
  label: string
  value: string
}

/** Placeholder pictogram shown in a project frame until its thumbnail exists. */
export type PreviewKind = 'layout' | 'image' | 'ad' | 'post' | 'video' | 'book' | 'doc' | 'chart' | 'brochure'

export interface Project {
  title: string
  /** Path under `public/`, e.g. `/work/kissflow/ebook-01.jpg`. Omitted → placeholder visual. */
  thumbnail?: string
  objective?: string
  goal?: string
  impact?: string
  caseStudyHref?: string
}

export interface WorkCategory {
  id: string
  label: string
  kind: PreviewKind
  /** Verified projects. Empty → `placeholders` cards with the same structure are shown. */
  projects: Project[]
  placeholders?: number
  /** Thumbnail ratio for this category (CSS aspect-ratio). Defaults to the gallery's `ratio`. */
  ratio?: string
}

export interface Work {
  heading: string
  /** Default thumbnail ratio — one ratio per grid keeps rows aligned. */
  ratio: string
  categories: WorkCategory[]
}

export interface CaseStudy {
  name: string
  tagline: string
  cover: StoryImage
  facts: { label: string; value: string }[]
  /** The full case study, told natively in the section (see caseStudyStory.ts). */
  story: Story
  /** Where it was first published. */
  source: { href: string; label: string }
  /** The live product. */
  site?: { href: string; label: string }
}

export interface Company {
  id: CompanyId
  number: string
  name: string
  /** Official logo files (public/logos), shown unmodified. */
  /** `tabHeight`: rendered height in reference px — balances each file's built-in padding. */
  /** `onDark`: the official light-on-dark version, for the glass company selector. */
  logo: { src: string; onDark?: string; width: number; height: number; wordmark: boolean; tabHeight: number }
  /** `note`: optional footnote under the metrics (e.g. how a figure was calculated). */
  impact: { heading: string; description: string; metrics: Metric[]; note?: string }
  role: { heading: string; summary: string; rows: RoleRow[] }
  work?: Work
  caseStudy?: CaseStudy
}

// Placeholder for unverified figures: const XX = 'XX' (unused while the CTR stat is hidden)

export const COMPANIES: Company[] = [
  {
    id: 'rocketium',
    number: '01',
    name: 'Rocketium',
    logo: { src: '/logos/rocketium-black.svg', onDark: '/logos/rocketium-white.svg', width: 229, height: 57, wordmark: true, tabHeight: 46 },
    impact: {
      heading: 'Impact at a glance.',
      description: 'A snapshot of the marketing, website and visual communication work I contributed to at Rocketium.',
      metrics: [
        { value: '75+', label: 'Assets shipped' },
        { value: '14+', label: 'Framer websites shipped' },
        { value: '50+', label: 'Blog covers designed' },
        // Campaign CTR hidden until the verified figure is supplied (was an `XX%` placeholder) — never derived
        // from other analytics. Restore: { value: `${XX}%`, label: 'Campaign CTR' }
      ],
    },
    role: {
      heading: 'My role & contribution',
      summary:
        'Worked across brand, marketing and product-facing initiatives, creating scalable visual communication and creative systems that supported campaigns, websites and business goals.',
      rows: [
        { label: 'Role', value: 'Visual Designer – Marketing, Brand & Digital Experiences' },
        {
          label: 'Key contributions',
          value: 'Campaign creatives, website design and development, Framer websites, blog covers, landing pages, marketing collateral, social media assets and visual communication systems.',
        },
        { label: 'Collaboration', value: 'Marketing, product, sales and leadership teams.' },
        { label: 'Approach', value: 'Design-led problem solving combined with AI-assisted creative workflows, rapid prototyping and scalable production systems.' },
      ],
    },
    work: {
      heading: 'Selected work',
      ratio: '16 / 10',
      categories: [
        { id: 'websites', label: 'Websites', kind: 'layout', projects: [] },
        { id: 'blog-covers', label: 'Blog Covers', kind: 'image', projects: [] },
        { id: 'paid-ads', label: 'Paid Ads', kind: 'ad', projects: [] },
        { id: 'linkedin-posts', label: 'LinkedIn Posts', kind: 'post', projects: [] },
      ],
    },
  },
  {
    id: 'kissflow',
    number: '02',
    name: 'Kissflow',
    logo: { src: '/logos/kissflow.svg', onDark: '/logos/kissflow-white.svg', width: 170, height: 28, wordmark: true, tabHeight: 27 },
    impact: {
      heading: 'Impact at a glance.',
      description: 'A snapshot of the marketing content and campaign design I contributed to at Kissflow, spanning demand generation, thought leadership and brand communication.',
      metrics: [
        { value: '25+', label: 'Marketing assets designed' },
        { value: '12+', label: 'E-books & case study reports' },
        { value: '0.59%', label: 'Combined paid campaign CTR*' },
      ],
      note: 'Combined CTR calculated from three campaigns with complete analytics data available.',
    },
    role: {
      heading: 'My role & contribution',
      summary:
        "As a Visual Design Intern, I contributed to Kissflow's marketing and demand-generation initiatives, translating content and campaign briefs into engaging visual communication across digital and print formats.",
      rows: [
        { label: 'Role', value: 'Visual Design Intern' },
        { label: 'Key contributions', value: 'E-books, case study reports, one-pagers, event brochures, paid advertisements, social media creatives and infographics.' },
        { label: 'Collaboration', value: 'Worked closely with marketing, content and design teams to translate campaign objectives and content requirements into effective visual assets.' },
        {
          label: 'Approach',
          value:
            'Focused on simplifying information-heavy content through clear visual hierarchies, consistent brand language and engaging layouts. Adapted creative concepts across different marketing formats while keeping communication clear, cohesive and campaign-focused.',
        },
      ],
    },
    work: {
      heading: 'Selected work',
      ratio: '4 / 3',
      categories: [
        // Bodies come from kissflow/KissflowWork.tsx (KISSFLOW_CATEGORY), content from kissflowContent.ts.
        { id: 'e-books', label: 'E-books', kind: 'book', projects: [] },
        { id: 'case-study-reports', label: 'Case Studies', kind: 'doc', projects: [] },
        { id: 'brochures', label: 'Brochures & One Pagers', kind: 'brochure', projects: [] },
        { id: 'paid-ads', label: 'Paid Ads', kind: 'ad', projects: [] },
        { id: 'social-media', label: 'Social Media', kind: 'post', projects: [] },
        { id: 'infographics', label: 'Infographics', kind: 'chart', projects: [] },
      ],
    },
  },
  {
    id: 'quickapp-studio',
    number: '03',
    name: 'QuickApp Studio',
    // Mark only (no wordmark in the source file) — the name is set beside it.
    logo: { src: '/logos/quickapp-studio.png', width: 640, height: 708, wordmark: false, tabHeight: 38 },
    impact: {
      heading: 'Designing the product.',
      description: 'UX Designer at QuickApp Studio — research, flows and interfaces for TrackPilots.ai, from the first interview to launch.',
      // No stats shown for QuickApp Studio — the TrackPilots.ai case study carries the story.
      metrics: [],
    },
    role: {
      heading: 'My role & contribution',
      summary: 'UX Designer at QuickApp Studio, working on product design and building the product experience — with TrackPilots.ai as the featured project.',
      rows: [
        { label: 'Role', value: 'UX Designer' },
        { label: 'Key contributions', value: 'UX research, information architecture, wireframing & prototyping, and high-fidelity web app design' },
        { label: 'Collaboration', value: 'A five-person team with Karthick Raghavan, Jagadheesan, Akalya and Nishwanth; product owners and department heads as stakeholders' },
        { label: 'Approach', value: 'Design thinking — empathize, define, ideate, design, test, launch' },
      ],
    },
    caseStudy: {
      name: 'TrackPilots.ai',
      tagline: 'An AI-powered workforce productivity platform — the complete UX journey, from research to launch.',
      cover: TRACKPILOTS_COVER,
      facts: [
        { label: 'Role', value: 'UX Designer' },
        { label: 'Duration', value: '5 months · Sep 2024 – Mar 2025' },
        { label: 'Team', value: 'Mahendran, Karthick Raghavan, Jagadheesan, Akalya, Nishwanth' },
        { label: 'Tools', value: 'Figma · Miro · Notion · Slack' },
      ],
      story: TRACKPILOTS_STORY,
      source: { href: TRACKPILOTS_SOURCE, label: 'Behance' },
      site: { href: 'https://trackpilots.com', label: 'trackpilots.com' },
    },
  },
]

export const COMPANY_IDS = COMPANIES.map((c) => c.id)
