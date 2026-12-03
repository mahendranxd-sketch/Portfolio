import type { CaseStudyPage } from '../../experimental/data/collections'

/**
 * Kissflow selected work — every asset from ~/Downloads/KISSFLow, converted to WebP in
 * public/work/professional/kissflow/. Titles are read from the artwork itself. Only paid ads
 * carry objective / goal / impact; their numbers are from the campaign analytics screenshot.
 */
export interface KfDoc {
  id: string
  title: string
  /** Shown in the reader's kicker, e.g. 'E-book'. */
  kind: string
  pages: CaseStudyPage[]
}

export interface KfImage {
  src: string
  w: number
  h: number
  title: string
}

export interface KfAd {
  id: string
  title: string
  image: KfImage
  persona: string
  status: string
  liveDate: string
  objective: string
  goal: string
  impact: string
  /** `null` = not visible in the source analytics. */
  stats: { spend: number; leads: number; impressions: number; attention: number; clicks: number | null; ctr: number | null }
}

export interface KfSocial {
  id: string
  title: string
  src: string
  w: number
  h: number
  video?: boolean
}

export const KF_CASE_STUDIES: KfDoc[] = [
  { id: 'coca-cola', title: "Coca-Cola", kind: 'Case study report', pages: [{ src: '/work/professional/kissflow/case-studies/coca-cola.webp', w: 1200, h: 6355 }] },
  { id: 'basic-chemical-industries', title: "Basic Chemical Industries", kind: 'Case study report', pages: [{ src: '/work/professional/kissflow/case-studies/basic-chemical-industries.webp', w: 700, h: 3708 }] },
]

export const KF_ONE_PAGERS: KfDoc[] = [
  { id: 'vendor-onboarding', title: "Vendor / Dealer Onboarding App", kind: 'One pager', pages: [{ src: '/work/professional/kissflow/one-pagers/vendor-onboarding.webp', w: 1200, h: 3846 }] },
  { id: 'invoice-processing', title: "Invoice Processing App", kind: 'One pager', pages: [{ src: '/work/professional/kissflow/one-pagers/invoice-processing.webp', w: 1200, h: 4243 }] },
]

export const KF_EBOOKS: KfDoc[] = [
  { id: 'retail', title: "The Backbone of Retail", kind: 'E-book', pages: [{ src: '/work/professional/kissflow/ebooks/retail/page-01.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-02.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-03.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-04.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-05.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-06.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-07.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-08.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-09.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-10.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-11.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-12.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/retail/page-13.webp', w: 724, h: 1024 }] },
  { id: 'higher-ed', title: "Higher Ed's Biggest Operational Risk", kind: 'E-book', pages: [{ src: '/work/professional/kissflow/ebooks/higher-ed/page-01.webp', w: 868, h: 1224 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-02.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-03.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-04.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-05.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-06.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-07.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-08.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-09.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-10.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-11.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-12.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-13.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-14.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-15.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-16.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-17.webp', w: 724, h: 1024 }, { src: '/work/professional/kissflow/ebooks/higher-ed/page-18.webp', w: 868, h: 1224 }] },
  { id: 'logistics', title: "Logistics Plus \u00d7 Kissflow", kind: 'E-book', pages: [{ src: '/work/professional/kissflow/ebooks/logistics/page-01.webp', w: 827, h: 1170 }, { src: '/work/professional/kissflow/ebooks/logistics/page-02.webp', w: 827, h: 1170 }, { src: '/work/professional/kissflow/ebooks/logistics/page-03.webp', w: 827, h: 1170 }, { src: '/work/professional/kissflow/ebooks/logistics/page-04.webp', w: 827, h: 1170 }, { src: '/work/professional/kissflow/ebooks/logistics/page-05.webp', w: 827, h: 1170 }, { src: '/work/professional/kissflow/ebooks/logistics/page-06.webp', w: 827, h: 1170 }, { src: '/work/professional/kissflow/ebooks/logistics/page-07.webp', w: 827, h: 1170 }, { src: '/work/professional/kissflow/ebooks/logistics/page-08.webp', w: 827, h: 1170 }, { src: '/work/professional/kissflow/ebooks/logistics/page-09.webp', w: 827, h: 1170 }] },
]

export const KF_BROCHURES: KfDoc[] = [
  { id: 'higher-ed-brochure', title: "The Digital Backbone for Higher Education", kind: 'Event brochure', pages: [{ src: '/work/professional/kissflow/brochure/page-01.webp', w: 1000, h: 1417 }, { src: '/work/professional/kissflow/brochure/page-02.webp', w: 1000, h: 1416 }, { src: '/work/professional/kissflow/brochure/page-03.webp', w: 1000, h: 1416 }, { src: '/work/professional/kissflow/brochure/page-04.webp', w: 1000, h: 1416 }] },
]

export const KF_ADS: KfAd[] = [
  { id: 'transformation-dark', title: '70% of Digital Transformations Fail — dark', image: { src: '/work/professional/kissflow/ads/transformation-dark.webp', w: 900, h: 900, title: "70% of Digital Transformations Fail (dark)" }, persona: 'IT + DT/BT + Enterprise Architect', status: 'Still running', liveDate: '30 Jan 2026', objective: 'Drive downloads of The Modern CIO Playbook from IT and digital-transformation leaders.', goal: 'Lead generation', impact: 'Conversion rate of 33.33% and a CTR in line with industry benchmarks; attention time below the industry standard.', stats: { spend: 71.99, leads: 1, impressions: 484, attention: 3.3, clicks: 3, ctr: 0.62 } },
  { id: 'transformation-white', title: '70% of Digital Transformations Fail — light', image: { src: '/work/professional/kissflow/ads/transformation-white.webp', w: 900, h: 900, title: "70% of Digital Transformations Fail (light)" }, persona: 'IT + DT/BT + Enterprise Architect', status: 'Still running', liveDate: '30 Jan 2026', objective: 'Drive downloads of The Modern CIO Playbook from IT and digital-transformation leaders.', goal: 'Lead generation', impact: 'Conversion rate of 50% and a CTR in line with industry benchmarks; attention time below the industry standard.', stats: { spend: 109.85, leads: 3, impressions: 703, attention: 2.98, clicks: 6, ctr: 0.85 } },
  { id: 'capex-dark', title: '180 Days → 18 Days — dark', image: { src: '/work/professional/kissflow/ads/capex-dark.webp', w: 900, h: 900, title: "180 Days \u2192 18 Days (dark)" }, persona: 'IT + DT/BT + Enterprise Architect', status: 'Still running', liveDate: '30 Jan 2026', objective: 'Drive downloads of The Modern CIO Playbook from IT and digital-transformation leaders.', goal: 'Lead generation', impact: 'CTR low but in line with the industry benchmark; attention time below the industry standard.', stats: { spend: 30.29, leads: 0, impressions: 507, attention: 3.42, clicks: 1, ctr: 0.2 } },
  { id: 'capex-white', title: '180 Days → 18 Days — light', image: { src: '/work/professional/kissflow/ads/capex-white.webp', w: 900, h: 900, title: "180 Days \u2192 18 Days (light)" }, persona: 'IT + DT/BT + Enterprise Architect', status: 'Still running', liveDate: '30 Jan 2026', objective: 'Drive downloads of The Modern CIO Playbook from IT and digital-transformation leaders.', goal: 'Lead generation', impact: 'Highest attention time of the set (3.36s) on 509 impressions.', stats: { spend: 62.67, leads: 0, impressions: 509, attention: 3.36, clicks: null, ctr: null } },
]

export const KF_SOCIAL: KfSocial[] = [
  { id: 'fourth-of-july', title: 'Fourth of July', src: '/work/professional/kissflow/social/fourth-of-july.webp', w: 866, h: 870 },
  { id: 'pongal', title: 'Happy Pongal', src: '/work/professional/kissflow/social/pongal.webp', w: 566, h: 1016 },
  { id: 'give-to-gain', title: 'Give to Gain', src: '/work/professional/kissflow/social/give-to-gain.webp', w: 1000, h: 895 },
  { id: 'houston-race', title: 'Houston Race Car Event', src: '/work/professional/kissflow/social/houston-race-car-event.webm', w: 1, h: 1, video: true },
  { id: 'ramadan', title: 'Ramadan Kareem', src: '/work/professional/kissflow/social/ramadan.webp', w: 1000, h: 1062 },
]

export const KF_INFOGRAPHICS: KfImage[] = [
  { src: '/work/professional/kissflow/infographics/infographic-01.webp', w: 1600, h: 838, title: 'Infographic 01' },
  { src: '/work/professional/kissflow/infographics/infographic-02.webp', w: 1600, h: 840, title: 'Infographic 02' },
  { src: '/work/professional/kissflow/infographics/infographic-03.webp', w: 1600, h: 838, title: 'Infographic 03' },
  { src: '/work/professional/kissflow/infographics/infographic-04.webp', w: 1600, h: 838, title: 'Infographic 04' },
  { src: '/work/professional/kissflow/infographics/infographic-05.webp', w: 1600, h: 838, title: 'Infographic 05' },
  { src: '/work/professional/kissflow/infographics/infographic-06.webp', w: 1600, h: 836, title: 'Infographic 06' },
  { src: '/work/professional/kissflow/infographics/infographic-07.webp', w: 1600, h: 836, title: 'Infographic 07' },
  { src: '/work/professional/kissflow/infographics/infographic-08.webp', w: 1600, h: 838, title: 'Infographic 08' },
  { src: '/work/professional/kissflow/infographics/infographic-09.webp', w: 1600, h: 838, title: 'Infographic 09' },
  { src: '/work/professional/kissflow/infographics/infographic-10.webp', w: 1600, h: 838, title: 'Infographic 10' },
  { src: '/work/professional/kissflow/infographics/infographic-11.webp', w: 1600, h: 838, title: 'Infographic 11' },
]
