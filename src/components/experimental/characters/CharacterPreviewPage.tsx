import { useEffect, useState, type ReactNode } from 'react'
import CatCharacter from './CatCharacter'
import { CAT_POSE_LABEL, CAT_POSES, CAT_RIG } from './CatRig'
import { CAT_STATES, useCatStateMachine } from './CatStateMachine'
import MahiCharacter from './MahiCharacter'
import { MAHI_RIG, MAHI_VIEW_LABEL, MAHI_VIEWS } from './MahiRig'
import { MAHI_STATES, useMahiStateMachine, type MahiEvent } from './MahiStateMachine'

/**
 * /dev/characters — review page for the character system: every approved view and pose next to
 * the source sheets, the rig cut lines, both state machines driven live, and the artwork that is
 * still missing. Toggle the backdrop to check the cut-outs on dark and on cream.
 */
const Btn = ({ onClick, active, children }: { onClick: () => void; active?: boolean; children: ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`rounded-[4px] border px-2.5 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.08em] transition-colors ${active ? 'border-primary bg-primary text-[#171015]' : 'border-current/30 hover:border-primary'}`}
  >
    {children}
  </button>
)

const Panel = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-[10px] border border-current/15 p-5">
    <h2 className="mb-5 flex items-center gap-2.5 font-mono text-[0.8rem] font-bold uppercase tracking-[0.1em]">
      <span className="size-2.5 rounded-full bg-primary" aria-hidden /> {title}
    </h2>
    {children}
  </section>
)

export default function CharacterPreviewPage() {
  const [light, setLight] = useState(false)
  const [showCuts, setShowCuts] = useState(false)
  const mahi = useMahiStateMachine({ view: 'front' })
  const cat = useCatStateMachine('sleep')

  useEffect(() => {
    document.title = 'Character preview — MAHIVERSEE OS'
  }, [])

  const events: [string, MahiEvent][] = [
    ['Look around', { type: 'LOOK_AROUND' }],
    ['Walk', { type: 'WALK' }],
    ['Sit', { type: 'SIT' }],
    ['Type', { type: 'TYPE' }],
    ['Idle', { type: 'IDLE' }],
  ]

  return (
    <div className={`min-h-svh px-5 py-8 sm:px-10 ${light ? 'bg-cream text-ink' : 'bg-[#171015] text-cream'}`}>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[0.75rem] uppercase tracking-[0.12em] opacity-60">MAHIVERSEE OS · dev</p>
          <h1 className="mt-1 font-display text-[2.2rem] font-bold tracking-[-0.03em]">Character preview</h1>
          <p className="mt-1 max-w-[46rem] text-[0.95rem] opacity-75">
            The approved sheets, cut out (scripts/characters/extract.py) and rendered as pixel art (pixel_characters.py) — the same character as the homepage and Professional Work. Idle breathing lifts the upper rig layers over the art’s own pixels.
          </p>
        </div>
        <div className="flex gap-2">
          <Btn onClick={() => setLight((l) => !l)} active={light}>
            Cream backdrop
          </Btn>
          <Btn onClick={() => setShowCuts((c) => !c)} active={showCuts}>
            Show rig cuts
          </Btn>
        </div>
      </header>

      <div className="grid gap-6">
        <Panel title="Mahi — five approved views">
          <div className="flex flex-wrap items-end gap-8">
            {MAHI_VIEWS.map((v) => (
              <figure key={v} className="flex flex-col items-center gap-3">
                <span className="relative">
                  <MahiCharacter view={v} scale="0.5px" label={`Mahi, ${MAHI_VIEW_LABEL[v]}`} />
                  {showCuts &&
                    MAHI_RIG[v].layers.slice(1).map((l) => (
                      <span key={l.from} className="absolute inset-x-0 border-t border-dashed border-primary" style={{ top: `${(l.from + 0.025) * 100}%` }} aria-hidden />
                    ))}
                </span>
                <figcaption className="font-mono text-[0.75rem] uppercase tracking-[0.08em] opacity-70">{MAHI_VIEW_LABEL[v]}</figcaption>
              </figure>
            ))}
          </div>
          <img src="/characters/reference/mahi-model-sheet.png" alt="Approved Mahi five-view model sheet (reference)" className="mt-6 w-full max-w-[900px] rounded-[6px] opacity-90" />
        </Panel>

        <Panel title="Cat — four approved poses">
          <div className="flex flex-wrap items-end gap-10">
            {CAT_POSES.map((p) => (
              <figure key={p} className="flex flex-col items-center gap-3">
                <span className="relative">
                  <CatCharacter pose={p} scale="0.6px" label={`Cat, ${CAT_POSE_LABEL[p]}`} />
                  {showCuts && <span className="absolute inset-x-0 border-t border-dashed border-primary" style={{ top: `${(CAT_RIG[p].layers[0].from + 0.04) * 100}%` }} aria-hidden />}
                </span>
                <figcaption className="font-mono text-[0.75rem] uppercase tracking-[0.08em] opacity-70">{CAT_POSE_LABEL[p]}</figcaption>
              </figure>
            ))}
          </div>
          <img src="/characters/reference/cat-model-sheet.png" alt="Approved cat four-pose model sheet (reference)" className="mt-6 w-full max-w-[900px] rounded-[6px] opacity-90" />
        </Panel>

        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="Mahi — state machine (live)">
            <div className="flex flex-wrap items-end gap-8">
              <MahiCharacter view={mahi.view} scale="0.55px" label={`Mahi, ${MAHI_VIEW_LABEL[mahi.view]}`} />
              <div className="min-w-[16rem] flex-1 space-y-4">
                <p className="font-mono text-[0.78rem]">
                  state <b className="text-primary">{mahi.state}</b> · view <b className="text-primary">{mahi.view}</b>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {MAHI_VIEWS.map((v) => (
                    <Btn key={v} onClick={() => mahi.send({ type: 'FACE', view: v })} active={mahi.view === v && mahi.state === 'idle'}>
                      {MAHI_VIEW_LABEL[v]}
                    </Btn>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {events.map(([label, e]) => (
                    <Btn key={label} onClick={() => mahi.send(e)}>
                      {label}
                    </Btn>
                  ))}
                </div>
                <p role="status" className="min-h-[3em] text-[0.85rem] opacity-80">
                  {mahi.blocked ? (
                    <>
                      <b className="text-primary">{MAHI_STATES[mahi.blocked].label}: artwork needed.</b> {MAHI_STATES[mahi.blocked].needs} Staying on the approved idle.
                    </>
                  ) : null}
                </p>
              </div>
            </div>
          </Panel>

          <Panel title="Cat — state machine (live)">
            <div className="flex flex-wrap items-end gap-8">
              <CatCharacter pose={cat.pose} scale="0.7px" label={`Cat, ${CAT_POSE_LABEL[cat.pose]}`} />
              <div className="min-w-[14rem] flex-1 space-y-4">
                <p className="font-mono text-[0.78rem]">
                  pose <b className="text-primary">{cat.pose}</b>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(['SLEEP', 'SIT', 'WALK', 'STRETCH'] as const).map((t) => (
                    <Btn key={t} onClick={() => cat.send({ type: t })} active={cat.pose === t.toLowerCase()}>
                      {t.toLowerCase()}
                    </Btn>
                  ))}
                </div>
                <p className="text-[0.85rem] opacity-80">{CAT_STATES[cat.pose].note}</p>
              </div>
            </div>
          </Panel>
        </div>

        <Panel title="Artwork still needed">
          <ul className="space-y-2 text-[0.92rem]">
            {Object.entries(MAHI_STATES)
              .filter(([, s]) => !s.available)
              .map(([k, s]) => (
                <li key={k}>
                  <b>Mahi · {s.label}</b> — <span className="opacity-80">{s.needs}</span>
                </li>
              ))}
            <li>
              <b>Cat · Walk cycle</b> — <span className="opacity-80">4–6 frames; the sheet has one walk key pose.</span>
            </li>
            <li>
              <b>Higher-resolution sources</b> — <span className="opacity-80">the sheets are flattened screenshots (~470 px per figure). Layered PNG/PSD originals would give crisper sprites and true separate parts.</span>
            </li>
          </ul>
        </Panel>
      </div>
    </div>
  )
}
