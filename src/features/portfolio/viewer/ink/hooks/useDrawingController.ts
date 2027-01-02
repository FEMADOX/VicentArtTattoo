import { useTransform } from 'motion/react'
import { useCallback, useId, useRef, useState } from 'react'
import { useSiteMotionContext } from '@/contexts/useSiteMotion'
import type { TattooImage } from '@/features/portfolio/types'
import type { InkFillPattern } from '@/features/portfolio/utils/ink-drawing'
import {
  getDrawingState,
  getDurationLabel,
  getInkDisplayState,
  getInkPresentation,
  getStatusLabel,
  getVideoSource,
  getViewIndexAttribute,
  isViewInteractive
} from '@/features/portfolio/utils/ink-presentation'
import {
  COLOR_END,
  INK_DURATION,
  OUTLINE_END,
  SHADING_END
} from '@/features/portfolio/utils/ink-timeline'
import type { TattooViewSequence } from '@/features/portfolio/utils/ink-views'
import type { TattooVideoConfig } from '@/features/portfolio/utils/video-view'
import type { DrawingFrameProps } from '@/features/portfolio/viewer/types'
import useTattooViews from '../../hooks/useTattooViews'
import type { DrawingSurfaceProps } from '../DrawingSurface'
import useDrawingInView from './useDrawingInView'
import usePlayback from './usePlayback'

type DrawingControllerOptions = {
  image: TattooImage
  paths: readonly string[]
  fill: InkFillPattern
  sequence: TattooViewSequence | undefined
  video: TattooVideoConfig | undefined
  initialComplete: boolean | undefined
  initialSpeed: number | undefined
  onAnimationStart: (() => void) | undefined
  inDialog: boolean
}

const useDrawingController = ({
  image,
  paths,
  fill,
  sequence,
  video,
  initialComplete,
  initialSpeed = 1,
  onAnimationStart,
  inDialog
}: DrawingControllerOptions) => {
  const { enabled } = useSiteMotionContext()
  const [speed, setSpeed] = useState(initialSpeed)
  const [originalVisible, setOriginalVisible] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const [viewerOpen, setViewerOpen] = useState(false)
  const [viewerImage, setViewerImage] = useState<TattooImage>(image)
  const originalElementRef = useRef<HTMLButtonElement | null>(null)
  const setOriginalElement = useCallback(
    (element: HTMLButtonElement | null) => {
      originalElementRef.current = element
    },
    []
  )
  const { inView, onFrameChange } = useDrawingInView(inDialog)
  const {
    clock,
    status,
    phase,
    ready,
    failure,
    imageRef,
    svgRef,
    needleRef,
    finish,
    play
  } = usePlayback({
    enabled,
    inView,
    initialComplete,
    strokeWidth: fill.strokeWidth,
    speed,
    onAnimationStart
  })
  const views = useTattooViews({
    sequence,
    image,
    visible: inView,
    interactive: isViewInteractive(status, viewerOpen)
  })
  const resetViews = views.reset
  const showRecordedViews = () => {
    resetViews()
    setOriginalVisible(false)
    setResetKey(value => value + 1)
  }

  const statusId = useId()
  const photoOpacity = useTransform(clock, [COLOR_END, INK_DURATION], [0, 1])
  const surfaceOpacity = useTransform(clock, [COLOR_END, INK_DURATION], [1, 0])
  const contoursOpacity = useTransform(
    clock,
    [OUTLINE_END, SHADING_END],
    [1, 0]
  )

  const { exploring, displayed, depthVisibility } = getInkDisplayState(
    sequence,
    status,
    views.frame,
    image
  )
  const {
    canReplay,
    showOriginalDisabled,
    speedDisabled,
    showSketch,
    overlayVisibility,
    svgVisibility
  } = getInkPresentation({
    enabled,
    ready,
    failed: failure !== null,
    originalVisible,
    status,
    referenceIndex: sequence?.referenceIndex,
    index: views.index
  })
  const label = getStatusLabel(status, ready, phase, showOriginalDisabled)

  const replay = () => {
    showRecordedViews()
    play()
  }

  const showOriginal = () => {
    resetViews()
    finish()
    setOriginalVisible(true)
  }

  const showViewer = () => {
    finish()
    if (inDialog) {
      setOriginalVisible(true)
      return
    }
    setViewerImage({ ...image, ...displayed })
    setViewerOpen(true)
  }

  const changeSpeed = (values: number[]) => setSpeed(values[0] ?? 1)

  const closeViewer = () => setViewerOpen(false)

  const returnFocus = () =>
    originalElementRef.current?.focus({ preventScroll: true })

  const frame: Omit<DrawingFrameProps, 'children'> = {
    video,
    image,
    onFrameChange,
    complete: status === 'complete' && !originalVisible,
    resetKey,
    reducedMotion: !enabled,
    pointerHandlers: views.pointerHandlers,
    inDialog,
    onEnlarge: showViewer,
    onEnlargeButton: setOriginalElement,
    statusId,
    multiple: sequence !== undefined
  }

  const surface: DrawingSurfaceProps = {
    image,
    displayed,
    fill,
    paths,
    showSketch,
    imageRef,
    enhanceBlacks: !video,
    idPrefix: statusId,

    opacity: {
      photo: photoOpacity,
      surface: surfaceOpacity,
      contours: contoursOpacity
    },
    visibility: {
      svg: exploring ? 'hidden' : svgVisibility,
      overlay: overlayVisibility,
      depth: depthVisibility
    },

    refs: { svg: svgRef, needle: needleRef }
  }

  return {
    status,
    phase,
    label,
    statusId,
    speed,
    speedDisabled,
    changeSpeed,
    canReplay,
    replay,
    duration: getDurationLabel(speed),
    viewIndex: getViewIndexAttribute(sequence, views.index),
    videoSource: getVideoSource(video),
    drawingState: getDrawingState(video, status),
    frame,
    surface,
    views,
    exploring,
    viewerOpen,
    originalVisible,
    showOriginalDisabled,
    finish,
    showOriginal,
    showViewer,
    showRecordedViews,
    setOriginalElement,
    returnFocus,
    closeViewer,
    viewerImage
  }
}

export default useDrawingController
