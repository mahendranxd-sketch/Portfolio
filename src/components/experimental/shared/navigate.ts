import type { MouseEvent } from 'react'

/**
 * In-page links (`#collection-id`) scroll smoothly (instantly under reduced motion) and record
 * the hash; anything else is left to the browser.
 */
export function onInPageLink(e: MouseEvent<HTMLAnchorElement>) {
  const href = e.currentTarget.getAttribute('href') ?? ''
  if (!href.startsWith('#')) return
  const target = document.getElementById(href.slice(1))
  if (!target) return
  e.preventDefault()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  history.pushState(null, '', href)
}

export const isExternal = (href: string) => /^https?:\/\//.test(href)
