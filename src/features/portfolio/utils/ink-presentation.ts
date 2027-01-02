import type { TattooImage } from '../types'
import { INK_DURATION, type InkPhase } from './ink-timeline'
import type { TattooViewFrame, TattooViewSequence } from './ink-views'
import type { TattooVideoConfig } from './video-view'

export type InkPlaybackStatus = 'waiting' | 'playing' | 'complete'

const phaseLabels: Record<InkPhase, string> = {
  outline: 'Drawing the contours',
  shading: 'Shading the whole tattoo',
  color: 'Finishing the tattoo in color',
  photo: 'Revealing the full photograph',
  complete: 'Finished tattoo'
}

export const getStatusLabel = (
  status: string,
  ready: boolean,
  phase: InkPhase,
  originalOnly: boolean
) => {
  if (status === 'waiting') return ready ? 'Ready to draw' : 'Preparing image'
  if (status === 'complete' && originalOnly) return 'Original photograph'
  return phaseLabels[phase]
}

export const isOriginalShown = (
  originalOnly: boolean,
  index: number,
  referenceIndex: number | undefined
) => {
  return (
    originalOnly && (referenceIndex === undefined || index === referenceIndex)
  )
}

type InkPresentationArgs = {
  enabled: boolean
  ready: boolean
  failed: boolean
  originalVisible: boolean
  status: InkPlaybackStatus
  referenceIndex: number | undefined
  index: number
}

export const getInkPresentation = ({
  enabled,
  ready,
  failed,
  originalVisible,
  status,
  referenceIndex,
  index
}: InkPresentationArgs) => {
  const renderable = ready && !failed
  const canReplay = enabled && renderable
  const originalOnly = originalVisible || failed
  const enhanced = renderable && !originalVisible
  const drawing = canReplay && !originalVisible && status !== 'complete'
  return {
    canReplay,
    originalOnly,
    showOriginalDisabled: isOriginalShown(originalOnly, index, referenceIndex),
    speedDisabled: !enabled || failed,
    showSketch: drawing,
    svgVisibility: enhanced ? 'visible' : 'hidden',
    overlayVisibility: drawing ? 'visible' : 'hidden'
  } as const
}

type InkDisplayStateArgs = {
  exploring: boolean
  displayed: TattooImage | TattooViewFrame
  depthVisibility: 'visible' | 'hidden'
}

export const getInkDisplayState = (
  sequence: TattooViewSequence | undefined,
  status: string,
  frame: TattooViewFrame,
  image: TattooImage
): InkDisplayStateArgs => {
  const exploring = sequence !== undefined && status === 'complete'
  return {
    exploring,
    displayed: exploring ? frame : image,
    depthVisibility: sequence === undefined ? 'visible' : 'hidden'
  }
}

export const getViewIndexAttribute = (
  sequence: TattooViewSequence | undefined,
  index: number
) => (sequence !== undefined ? String(index) : undefined)

export const getDrawingState = (
  video: TattooVideoConfig | undefined,
  status: InkPlaybackStatus
) => (video === undefined ? undefined : status)

export const isViewInteractive = (
  status: InkPlaybackStatus,
  viewerOpen: boolean
) => status === 'complete' && !viewerOpen

export const getVideoSource = (video: TattooVideoConfig | undefined) =>
  video?.sources.at(-1)?.src

export const getDurationLabel = (speed: number) =>
  `${(INK_DURATION / speed).toFixed(1)} s`
