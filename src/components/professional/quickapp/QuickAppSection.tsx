import CompanySection from '../shared/CompanySection'
import FeaturedCaseStudy, { caseStudyId } from './FeaturedCaseStudy'
import FeaturedWorkCard from './FeaturedWorkCard'
import { quickappDesk, quickappScene } from './quickappArt'
import type { Company } from '../companies'

/** QuickApp Studio — product studio environment, featured-work card beside the role, then the TrackPilots.ai case study. */
export default function QuickAppSection({ company }: { company: Company }) {
  return (
    <CompanySection company={company} scene={quickappScene} vignette={quickappDesk} aside={<FeaturedWorkCard company={company} target={caseStudyId(company)} />}>
      <FeaturedCaseStudy company={company} />
    </CompanySection>
  )
}
