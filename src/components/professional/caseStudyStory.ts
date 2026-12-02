/**
 * Building blocks for a native, story-told case study (rendered by quickapp/FeaturedCaseStudy).
 * A story is a few framing chapters, then the design phases in order; each holds a list of
 * blocks. All copy and images come from the published case study — nothing here is invented.
 */

export interface StoryImage {
  src: string
  w: number
  h: number
  alt: string
  caption?: string
}

export type StoryBlock =
  | { kind: 'text'; title?: string; body: string }
  | { kind: 'list'; title?: string; items: { lead?: string; text: string }[] }
  | { kind: 'image'; image: StoryImage; tall?: boolean }
  | { kind: 'gallery'; images: StoryImage[]; layout?: 'pair' | 'trio' | 'mosaic' | 'event' }
  /** Text beside an image; `flip` puts the image first. */
  | { kind: 'split'; title: string; body: string | string[]; image: StoryImage; flip?: boolean }
  /** Feature comparison: `values[row][column]` true = supported. */
  | { kind: 'compare'; title: string; intro: string; columns: string[]; highlight: number; rows: { label: string; values: boolean[] }[] }
  | { kind: 'quotes'; title: string; intro: string; groups: { label: string; tone: 'manager' | 'employee'; items: { title: string; quote: string }[] }[] }
  | { kind: 'survey'; title: string; intro: string; items: { question: string; yes: number }[] }
  | {
      kind: 'persona'
      name: string
      meta: string
      photo: StoryImage
      traits: string[]
      background: string
      mainGoal: string
      goals: string[]
      painPoints: string[]
    }
  | { kind: 'quote'; text: string }
  /** Two sides pulling against each other, resolved by `resolution`. */
  | { kind: 'tension'; sides: { who: string; feels: string; says: string }[]; resolution: string }
  /** Numbered outcome cards. */
  | { kind: 'goals'; title: string; items: { lead: string; text: string }[] }
  /** Journey map: what the persona does at each stage and how it feels (−2 … +2). */
  | { kind: 'journey'; title: string; intro: string; stages: { stage: string; does: string; feels: string; mood: number }[] }

export interface StoryPhase {
  id: string
  name: string
  /** Length as published. */
  duration?: string
  /** Accent taken from the case study's phase banners. */
  color: string
  blocks: StoryBlock[]
}

export interface Story {
  intro: { id: string; title: string; blocks: StoryBlock[] }[]
  phases: StoryPhase[]
}
