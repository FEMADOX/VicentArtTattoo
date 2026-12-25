import type { ReactNode } from 'react'
import type { TattooImage } from '../types'
import type { InkFillPattern } from '../utils/ink-drawing'
import type { TattooViewSequence } from '../utils/ink-views'
import type { TattooVideoConfig } from '../utils/video-view'

export type InkDrawingProps = {
  image: TattooImage
  paths: readonly string[]
  fill: InkFillPattern
  sequence?: TattooViewSequence | undefined
  video?: TattooVideoConfig | undefined
  initialComplete?: boolean | undefined
  onAnimationStart?: (() => void) | undefined
  inDialog?: boolean | undefined
  inlineGallery?: boolean | undefined
  originalAction?: ReactNode
}
