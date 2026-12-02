import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const ArrowUpRight = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

export const ChevronRight = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)

export const ProductIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="4" y="5" width="16" height="15" rx="3" />
    <path d="M9 5v4h6V5M9 13h6" />
  </svg>
)

export const CampaignIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M4 10v4h3l6 4V6L7 10H4Z" />
    <path d="M17 9.5a4 4 0 0 1 0 5M19.5 7a7.5 7.5 0 0 1 0 10" />
  </svg>
)

export const WebIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="m12 4 8 4-8 4-8-4 8-4Z" />
    <path d="m4 12 8 4 8-4M4 16l8 4 8-4" />
  </svg>
)

export const AiIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
    <path d="M12 9.5 13 11l1.5 1-1.5 1-1 1.5-1-1.5L9.5 12l1.5-1 1-1.5Z" />
  </svg>
)

export const MouseIcon = (p: IconProps) => (
  <svg {...base} width={22} height={30} viewBox="0 0 22 30" strokeWidth={1.4} {...p}>
    <rect x="1.5" y="1.5" width="19" height="27" rx="9.5" />
    <path d="M11 7v5" />
  </svg>
)

export const MenuIcon = (p: IconProps) => (
  <svg {...base} width={20} height={20} {...p}>
    <path d="M4 8h16M4 16h16" />
  </svg>
)

export const CloseIcon = (p: IconProps) => (
  <svg {...base} width={20} height={20} {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
)
