import type { PreviewKind } from './collections'

/**
 * Hero carousel — up to FIVE featured projects (extra entries are ignored). Placeholders until
 * real work is supplied: each points at its collection on this page. Replace `title`,
 * `description`, `cover` (path under public/) and `href` (external URL or '#collection-id').
 */
export interface FeaturedProject {
  id: string
  title: string
  category: string
  description: string
  /** Path under public/. Omitted → labelled placeholder artwork. */
  cover?: string
  /** Placeholder pictogram while there's no cover. */
  preview: PreviewKind
  href: string
  tags: string[]
  placeholder?: boolean
}

export const MAX_FEATURED = 5

const PLACEHOLDER_COPY = 'Placeholder — a featured project and its one-line story will appear here.'

export const FEATURED: FeaturedProject[] = [
  { id: 'featured-1', title: 'Featured project 01', category: 'Framer Projects', description: PLACEHOLDER_COPY, preview: 'browser', href: '#framer-projects', tags: ['Framer', 'Web'], placeholder: true },
  { id: 'featured-2', title: 'Featured project 02', category: 'Brand Identity', description: PLACEHOLDER_COPY, preview: 'brand', href: '#brand-identity', tags: ['Identity', 'Type'], placeholder: true },
  { id: 'featured-3', title: 'Featured project 03', category: 'Motion & AI Experiments', description: PLACEHOLDER_COPY, preview: 'video', href: '#motion-ai-experiments', tags: ['Motion', 'AI film'], placeholder: true },
  { id: 'featured-4', title: 'Featured project 04', category: '3D & Spline Experiments', description: PLACEHOLDER_COPY, preview: 'scene3d', href: '#3d-spline-experiments', tags: ['3D', 'Spline'], placeholder: true },
  { id: 'featured-5', title: 'Featured project 05', category: 'Landing Page Design', description: PLACEHOLDER_COPY, preview: 'desktop', href: '#landing-page-design', tags: ['Landing page'], placeholder: true },
].slice(0, MAX_FEATURED) as FeaturedProject[]
