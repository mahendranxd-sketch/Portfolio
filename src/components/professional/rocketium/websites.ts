import type { ExperimentalProject } from '../../experimental/data/collections'

const base = '/work/professional/rocketium/websites'
const site = (id: string, title: string, description: string, url: string): ExperimentalProject => ({
  id: `rk-${id}`,
  title,
  description,
  tools: [],
  preview: 'browser',
  size: 'half',
  cover: `${base}/${id}/thumb.webp`,
  coverSmall: `${base}/${id}/thumb-640.webp`,
  livePreview: { url, label: 'Rocketium website' },
})

/** Rocketium marketing pages on rocketium.ai. Objective / goal / impact to be supplied — not invented here. */
export const ROCKETIUM_WEBSITES: ExperimentalProject[] = [
  site('compare', 'Compare hub', 'The competitor comparison hub: how Rocketium stacks up against creative automation tools and agencies.', 'https://rocketium.ai/compare'),
  site('case-studies', 'Case studies', 'The customer stories index: brand-by-brand results in cards, leading with the headline metric.', 'https://rocketium.ai/case-studies'),
  site('nivea', 'Case study template — NIVEA', 'The case study page template, shown with NIVEA: headline result, key stats and the creatives behind them.', 'https://rocketium.ai/case-studies/nivea'),
  site('superside', 'Rocketium vs Superside', 'A head-to-head comparison page template: how each works, what each costs, and which fits.', 'https://rocketium.ai/compare/rocketium-vs-superside'),
]
