import type { MotionValue } from 'motion/react'
import type { ReactNode, RefObject } from 'react'
import type { TattooImage } from '../types'
import type { InkFillPattern } from '../utils/ink-drawing'
import type { TattooViewSequence } from '../utils/ink-views'
import type { TattooVideoConfig } from '../utils/video-view'
import type useTattooViews from './hooks/useTattooViews'

export type InkDrawingProps = {
  image: TattooImage
  paths: readonly string[]
  fill: InkFillPattern
  sequence?: TattooViewSequence | undefined
  video?: TattooVideoConfig | undefined
  initialComplete?: boolean | undefined
  initialSpeed?: number | undefined
  onControlsReady?: ((controls: HTMLFieldSetElement | null) => void) | undefined
  onAnimationStart?: (() => void) | undefined
  inDialog?: boolean | undefined
  inlineGallery?: boolean | undefined
  originalAction?: ReactNode
}
export type InlineArtworkPhotoProps = {
  image: TattooImage
  lazy?: boolean | undefined
}

export type InlineArtworkPhotoFrameProps = InlineArtworkPhotoProps & {
  recorded: boolean
}

type InkOpacity = {
  photo: MotionValue<number>
  surface: MotionValue<number>
  contours: MotionValue<number>
}

type Visibility = 'visible' | 'hidden'

type InkVisibility = {
  svg: Visibility
  overlay: Visibility
  depth: Visibility
}

type SvgRef = {
  svg: RefObject<SVGSVGElement | null>
  needle: RefObject<SVGGElement | null>
}

export type DrawingSvgProps = {
  image: TattooImage
  fill: InkFillPattern
  paths: readonly string[]
  opacity: InkOpacity
  visibility: InkVisibility
  refs: SvgRef
  idPrefix: string
  enhanceBlacks: boolean
}

export type DrawingFrameProps = {
  video: TattooVideoConfig | undefined
  hideVideoControls?: boolean | undefined
  image: TattooImage
  onFrameChange: (element: HTMLDivElement | null) => void
  complete: boolean
  resetKey: number
  reducedMotion: boolean
  children: ReactNode
  pointerHandlers: ReturnType<typeof useTattooViews>['pointerHandlers']
  inDialog: boolean
  onEnlarge: () => void
  onEnlargeButton: (element: HTMLButtonElement | null) => void
  statusId: string
  multiple: boolean
  inlineGallery?: boolean | undefined
}
