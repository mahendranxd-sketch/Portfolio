import CompanySection from '../shared/CompanySection'
import WorkShowcase from '../shared/WorkShowcase'
import { KISSFLOW_CATEGORY } from './KissflowWork'
import { kissflowScene, kissflowWindow } from './kissflowArt'
import type { Company } from '../companies'

/** Kissflow — lavender dusk city, window vignette, the seven-category content library (custom layouts per category). */
export default function KissflowSection({ company }: { company: Company }) {
  return (
    <CompanySection company={company} scene={kissflowScene} vignette={kissflowWindow}>
      <WorkShowcase company={company} bodies={KISSFLOW_CATEGORY} />
    </CompanySection>
  )
}
