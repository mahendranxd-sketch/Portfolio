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

export const FEATURED: FeaturedProject[] = [
  { id: 'featured-folio', title: 'Folio', category: 'Framer Projects', description: 'A portfolio template for designers, with case study pages and a CMS-powered journal.', cover: '/work/experimental/folio/thumb.webp', preview: 'browser', href: 'https://incomplete-fade-596362.framer.app/', tags: ['Framer', 'Template'] },
  { id: 'featured-nodal', title: 'NODAL Agent', category: 'Framer Projects', description: 'An AI agent platform template with an interactive workflow canvas.', cover: '/work/experimental/nodal/thumb.webp', preview: 'browser', href: 'https://mighty-koala-083214.framer.app/', tags: ['Framer', 'AI SaaS'] },
  { id: 'featured-bose', title: 'BOSE', category: 'Landing Page Design', description: 'A website redesign concept for BOSE.', cover: '/work/experimental/landing/bose-1.webp', preview: 'desktop', href: 'https://www.behance.net/gallery/239453901/BOSE-Website-Redesign', tags: ['Landing page', 'Web design'] },
  { id: 'featured-openclaw', title: 'Openclaw', category: 'Brand Identity', description: 'Brand identity revamp and landing page redesign for an AI execution platform.', cover: '/work/experimental/openclaw/thumb.webp', preview: 'brand', href: '#brand-identity', tags: ['Identity', 'Web'] },
  { id: 'featured-muepay', title: 'MUEPAY', category: 'Motion & AI Experiments', description: 'A motion piece for MUEPAY.', cover: '/work/experimental/motion/lets-make-it.mp4', preview: 'video', href: '#motion-ai-experiments', tags: ['Motion'] },
].slice(0, MAX_FEATURED) as FeaturedProject[]
