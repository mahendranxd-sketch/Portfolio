import { createContext, useContext } from 'react'

/** Shared by every dreamworld object: whether ambient motion runs, and the detail tier. */
export interface DreamSettings {
  /** Ambient motion (drift, bob, twinkle). False → objects hold their rest pose. */
  animate: boolean
  /** `low` on phones / weak devices: fewer stars, cars and voxels. */
  quality: 'full' | 'low'
}

export const DreamContext = createContext<DreamSettings>({ animate: false, quality: 'full' })
export const useDream = () => useContext(DreamContext)

/** Dreamworld palette — pastel environment colours; UI stays on the MAHIVERSEE system. */
export const DREAM = {
  skyFog: '#b98aae',
  moon: '#fbe9d4',
  moonGlow: '#ffd9c4',
  star: '#fff1dc',
  grass: '#c3e6a8',
  grassDark: '#93b685',
  stone: '#ecd3c3',
  rock: '#7b5a86',
  rockDark: '#5e4470',
  crystal: '#f39ac0',
  cream: '#fbefda',
  peach: '#f6b48e',
  pink: '#ea94b4',
  blossom: '#f6b0c8',
  lavender: '#b49ad6',
  violet: '#6d5394',
  orange: '#ff692e',
  wood: '#c98a62',
  window: '#ffd59a',
  skyline: '#8a6c9e',
  cloudTop: '#fde8ef',
  cloudMid: '#f2c3d4',
  cloudLow: '#d69bbb',
} as const

/** Tiny deterministic PRNG so the world is laid out identically every load. */
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
