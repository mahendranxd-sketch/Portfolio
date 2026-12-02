export type PathId = 'professional' | 'independent'

export interface WorkPath {
  id: PathId
  href: string
  title: string
  description: string
  labels: string[]
  tone: 'dark' | 'light'
}

/** TASK 05 — the two category paths. Copy is verbatim from the brief; no project claims. */
export const WORK_PATHS: WorkPath[] = [
  {
    id: 'professional',
    href: '/work/professional',
    title: 'Professional Work',
    description: 'Work I’ve contributed to across teams, products and campaigns.',
    labels: ['Rocketium', 'Kissflow', 'QuickApp Studio'],
    tone: 'dark',
  },
  {
    id: 'independent',
    href: '/work/independent',
    title: 'Independent & Experiments',
    description: 'Conceptual projects, creative experiments, Framer builds and self-initiated explorations.',
    labels: ['Concepts', 'Framer', 'Visual Explorations'],
    tone: 'light',
  },
]
