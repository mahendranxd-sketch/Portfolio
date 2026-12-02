import CompanySection from '../shared/CompanySection'
import WorkShowcase from '../shared/WorkShowcase'
import { kissflowScene, kissflowWindow } from './kissflowArt'
import type { Company } from '../companies'

/** Kissflow — lavender dusk city, window vignette, the seven-category content library. */
export default function KissflowSection({ company }: { company: Company }) {
  return (
    <CompanySection company={company} scene={kissflowScene} vignette={kissflowWindow}>
      <WorkShowcase company={company} />
    </CompanySection>
  )
}
