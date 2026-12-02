import { WORK_PATHS } from './paths'
import PathCard from './PathCard'
import { CARD_PX, selectionStore } from '../../scene/selection/selectionStore'

/**
 * Split layouts: the two path cards, positioned every frame by <SelectionStage/> so they sit on
 * their plinths in the 3D scene. Lives outside the aria-hidden canvas wrapper, so the links are
 * real, focusable and announced. Hidden + inert until revealed.
 */
export default function AnchoredPathCards() {
  return (
    <div data-cards="anchored" className="pointer-events-none absolute inset-0 z-20 hidden overflow-hidden split:block" aria-label="Choose a path" role="group">
      {WORK_PATHS.map((path, i) => (
        <div
          key={path.id}
          ref={(el) => void (selectionStore.anchors[i] = el)}
          className="invisible absolute left-0 top-0 origin-top-left opacity-0"
          style={{ width: CARD_PX.width, height: CARD_PX.height }}
          inert
        >
          <PathCard path={path} index={i} />
        </div>
      ))}
    </div>
  )
}
