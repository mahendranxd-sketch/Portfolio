import CompanySection from '../shared/CompanySection'
import WorkShowcase from '../shared/WorkShowcase'
import { DocGrid } from '../kissflow/KissflowWork'
import BlogCoverWall from './BlogCoverWall'
import RocketiumAds from './RocketiumAds'
import ExperimentalProjectCard from '../../experimental/shared/ExperimentalProjectCard'
import { ROCKETIUM_WEBSITES } from './websites'
import { ROCKETIUM_LINKEDIN } from './linkedinPosts'
import { rocketiumDesk, rocketiumScene } from './rocketiumArt'
import type { Company } from '../companies'

/** Rocketium — rocket-launch environment, desk vignette, selected work by category. */
export default function RocketiumSection({ company }: { company: Company }) {
  return (
    <CompanySection company={company} scene={rocketiumScene} vignette={rocketiumDesk}>
      <WorkShowcase company={company} bodies={{
        websites: () => (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-12 split:mt-[calc(32*var(--px))]">
            {ROCKETIUM_WEBSITES.map((p, i) => (
              <ExperimentalProjectCard key={p.id} project={p} category="Website" index={i} />
            ))}
          </div>
        ),
        'blog-covers': () => <BlogCoverWall />,
        'paid-ads': () => <RocketiumAds />, 'linkedin-posts': () => <DocGrid docs={ROCKETIUM_LINKEDIN} square /> }} />
    </CompanySection>
  )
}
