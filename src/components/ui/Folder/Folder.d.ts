import type { CSSProperties, JSX, ReactNode } from 'react'

export type FolderItem = { title?: string; description?: string; image?: string; alt?: string; content?: ReactNode } | ReactNode

export interface FolderProps {
  items?: FolderItem[]
  label?: string
  /** Local addition: text printed on the front face. */
  frontLabel?: string
  frontNote?: string
  mode?: 'flap' | 'book'
  variant?: 'solid' | 'glass'
  color?: string
  paperColor?: string
  tabPosition?: 'left' | 'center' | 'right'
  layout?: 'spread' | 'row' | 'stack'
  size?: number
  openOn?: 'click' | 'hover'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onItemClick?: (item: FolderItem, index: number) => void
  onItemDrop?: (item: FolderItem, index: number) => void
  draggable?: boolean
  zoomOnClick?: boolean
  peek?: boolean
  intro?: boolean
  tilt?: number
  bounce?: number
  speed?: number
  frost?: number
  closeOnOutsideClick?: boolean
  theme?: 'dark' | 'light'
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

export default function Folder(props: FolderProps): JSX.Element
