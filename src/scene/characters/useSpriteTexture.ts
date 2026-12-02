import { useEffect, useMemo } from 'react'
import { createSpriteTexture, spriteSize, type PixelSprite } from './pixel/pixelSprite'

export function useSpriteTexture(sprite: PixelSprite) {
  const texture = useMemo(() => createSpriteTexture(sprite), [sprite])
  useEffect(() => () => texture.dispose(), [texture])
  return { texture, ...spriteSize(sprite) }
}
