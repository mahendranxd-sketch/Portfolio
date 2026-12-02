import type { Object3D } from 'three'

/**
 * Imperative handles for the future scroll journey (Storyboard v1.0, beats 02–05).
 * Scene objects register themselves; a later ScrollTrigger timeline can grab them with
 * `sceneControls.get('mahi')` and tween position/rotation/scale or swap poses.
 */
export type SceneKey = 'mahi' | 'cat' | 'crt' | 'keyboard' | 'desk' | 'cameraRig' | 'pinboard'

const registry = new Map<SceneKey, Object3D>()
const apis = new Map<SceneKey, unknown>()

export const sceneControls = {
  /** Typed behaviour handles (e.g. Mahi's frame switching, keyboard key presses). */
  registerApi<T>(key: SceneKey, api: T) {
    apis.set(key, api)
    return () => {
      if (apis.get(key) === api) apis.delete(key)
    }
  },
  api<T>(key: SceneKey) {
    return apis.get(key) as T | undefined
  },
  register(key: SceneKey, object: Object3D) {
    registry.set(key, object)
    return () => {
      if (registry.get(key) === object) registry.delete(key)
    }
  },
  get(key: SceneKey) {
    return registry.get(key)
  },
}

/** Shared palette for 3D materials (approved tokens + scene-specific neutrals). */
export const SCENE_COLORS = {
  primary: '#ff692e',
  ink: '#1a1a1a',
  cream: '#fbefda',
  surface: '#e6d6c3',
  accent: '#8a7fa8',
  status: '#a6c46c',
  plastic: '#ecd8bb',
  plasticShade: '#d7bf9e',
  wood: '#8a5636',
  woodDark: '#4a2e22',
  frame: '#3a262c',
}
