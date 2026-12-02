import type { Story, StoryImage } from './caseStudyStory'
import { TRACKPILOTS_COVER, TRACKPILOTS_SOURCE, TRACKPILOTS_STORY } from './quickapp/trackpilots'

/**
 * Professional Work content — every word, metric and project on the page lives here; the
 * components in `shared/` and the per-company folders only lay it out.
 *
 * Nothing here is invented. Metric values are `XX` placeholders (except the 14 Framer websites
 * the brief confirmed), unknown copy is `TBA`, project lists are empty (→ placeholder cards),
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
  logo: { src: string; width: number; height: number; wordmark: boolean; tabHeight: number }
  impact: { heading: string; description: string; metrics: Metric[] }
  role: { heading: string; summary: string; rows: RoleRow[] }
  work?: Work
  caseStudy?: CaseStudy
}

const XX = 'XX'

export const COMPANIES: Company[] = [
  {
    id: 'rocketium',
    number: '01',
    name: 'Rocketium',
    logo: { src: '/logos/rocketium-black.svg', width: 229, height: 57, wordmark: true, tabHeight: 46 },
    impact: {
      heading: 'Impact at a glance.',
      description: 'A snapshot of the creative output, performance and digital experiences I contributed to at Rocketium.',
      metrics: [
        { value: `${XX}+`, label: 'Assets shipped' },
        { value: `${XX}%`, label: 'Website bounce rate improvement' },
        { value: `${XX}%`, label: 'Campaign CTR' },
        { value: '14', label: 'Framer websites shipped' },
      ],
    },
    role: {
      heading: 'My role & contribution',
      // Template copy — refine later.
      summary:
        'Worked across brand, marketing and product-facing initiatives, creating scalable visual communication and creative systems that supported campaigns, websites and business goals.',
      rows: [
        { label: 'Role', value: 'Design (Visual, Marketing & Product)' },
        { label: 'Key contributions', value: 'Campaigns, websites, content systems, social assets' },
        { label: 'Collaboration', value: 'Marketing, product, sales and leadership teams' },
        { label: 'Approach', value: 'Design + AI-assisted creative workflows, for faster and scalable production' },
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
        { id: 'in-house-assets', label: 'In-house Assets', kind: 'brochure', projects: [] },
      ],
    },
  },
  {
    id: 'kissflow',
    number: '02',
    name: 'Kissflow',
    logo: { src: '/logos/kissflow.svg', width: 170, height: 28, wordmark: true, tabHeight: 27 },
    impact: {
      heading: 'Impact at a glance.',
      description: 'A snapshot of the marketing content and campaign design I contributed to at Kissflow.',
      // Labels are editable template copy — confirm before publishing.
      metrics: [
        { value: `${XX}+`, label: 'Marketing assets designed' },
        { value: XX, label: 'E-books & case study reports' },
        { value: `${XX}%`, label: 'Paid campaign CTR' },
        { value: XX, label: 'Videos & infographics' },
      ],
    },
    role: {
      heading: 'My role & contribution',
      summary: TBA,
      rows: [
        { label: 'Role', value: TBA },
        { label: 'Key contributions', value: 'E-books, case study reports, paid ads, LinkedIn posts, videos, infographics and brochures' },
        { label: 'Collaboration', value: TBA },
        { label: 'Approach', value: TBA },
      ],
    },
    work: {
      heading: 'Selected work',
      ratio: '4 / 3',
      categories: [
        { id: 'e-books', label: 'E-books', kind: 'book', projects: [] },
        { id: 'case-study-reports', label: 'Case Study Report', kind: 'doc', projects: [] },
        { id: 'paid-ads', label: 'Paid Ads', kind: 'ad', projects: [] },
        { id: 'linkedin-posts', label: 'LinkedIn Posts', kind: 'post', projects: [] },
        { id: 'videos', label: 'Videos', kind: 'video', projects: [] },
        { id: 'infographics', label: 'Infographics', kind: 'chart', projects: [] },
        { id: 'brochures', label: 'Brochures', kind: 'brochure', projects: [] },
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
      heading: 'Impact at a glance.',
      description: 'UX Designer at QuickApp Studio — a snapshot of the product design work I contributed to.',
      // Labels are editable template copy — confirm before publishing.
      metrics: [
        { value: `${XX}+`, label: 'Product screens designed' },
        { value: XX, label: 'User flows designed' },
        { value: XX, label: 'Design iterations' },
        { value: `${XX}%`, label: 'Product outcome — to be confirmed' },
      ],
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
