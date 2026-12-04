import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { Company, CompanyId } from './companies'

/** Which section component renders each company (content comes from `companies.ts`). Each is its
 *  own chunk, so the page only downloads the company being viewed. */
export const SECTIONS: Record<CompanyId, LazyExoticComponent<ComponentType<{ company: Company }>>> = {
  rocketium: lazy(() => import('./rocketium/RocketiumSection')),
  kissflow: lazy(() => import('./kissflow/KissflowSection')),
  'quickapp-studio': lazy(() => import('./quickapp/QuickAppSection')),
}
