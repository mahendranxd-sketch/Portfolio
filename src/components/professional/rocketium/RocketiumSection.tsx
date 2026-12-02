import CompanySection from '../shared/CompanySection'
import WorkShowcase from '../shared/WorkShowcase'
import { rocketiumDesk, rocketiumScene } from './rocketiumArt'
import type { Company } from '../companies'

/** Rocketium — rocket-launch environment, desk vignette, selected work by category. */
export default function RocketiumSection({ company }: { company: Company }) {
  return (
    <CompanySection company={company} scene={rocketiumScene} vignette={rocketiumDesk}>
      <WorkShowcase company={company} />
    </CompanySection>
  )
}
