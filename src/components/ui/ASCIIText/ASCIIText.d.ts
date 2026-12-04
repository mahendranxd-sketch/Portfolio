import type { CSSProperties, JSX } from 'react'

/** Types for React Bits' ASCIIText (JS + CSS variant, added from the @react-bits registry). */
export interface ASCIITextProps {
  text?: string
  asciiFontSize?: number
  charset?: string
  fontFamily?: string
  fontWeight?: number
  textColor?: string
  colors?: string[]
  textScale?: number
  blocks?: number
  waves?: number
  waveSpeed?: number
  chroma?: number
  tilt?: number
  hueShift?: number
  scramble?: number
  clickRipple?: boolean
  intro?: boolean
  /** Local addition: replay the decode intro whenever `text` changes. */
  replayIntro?: boolean
  idle?: boolean
  interactive?: boolean
  theme?: 'dark' | 'light'
  className?: string
  style?: CSSProperties
}

export default function ASCIIText(props: ASCIITextProps): JSX.Element
