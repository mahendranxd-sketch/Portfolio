import type { ComponentType } from 'react'
import KissflowSection from './kissflow/KissflowSection'
import QuickAppSection from './quickapp/QuickAppSection'
import RocketiumSection from './rocketium/RocketiumSection'
import type { Company, CompanyId } from './companies'

/** Which section component renders each company (content comes from `companies.ts`). */
export const SECTIONS: Record<CompanyId, ComponentType<{ company: Company }>> = {
  rocketium: RocketiumSection,
  kissflow: KissflowSection,
  'quickapp-studio': QuickAppSection,
}
