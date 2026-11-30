import { useInView, useTransform } from 'motion/react'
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
import type { TattooViewSequence } from '@/features/portfolio/utils/ink-views'
import type { TattooVideoConfig } from '@/features/portfolio/utils/video-view'
import {
  COLOR_END,
  INK_DURATION,
  OUTLINE_END,
  SHADING_END
} from '../../utils/ink-timeline'
import type { InkDrawingFrameProps } from '../InkDrawingFrame'
import type { InkDrawingSurfaceProps } from '../InkDrawingSurface'
import useInkPlayback from './useInkPlayback'
import useInkSnapshot from './useInkSnapshot'
import useTattooViews from './useTattooViews'

type InkDrawingControllerOptions = {
  image: TattooImage
  paths: readonly string[]
  fill: InkFillPattern
  sequence: TattooViewSequence | undefined
  video: TattooVideoConfig | undefined
  initialComplete: boolean | undefined
  onAnimationStart: (() => void) | undefined
  inDialog: boolean
}

function useDrawingInView(inDialog: boolean) {
  const frameRef = useRef<HTMLDivElement>(null)
  const inView = useInView(frameRef, { amount: inDialog ? 'some' : 0.25 })
  const onFrameChange = useCallback((element: HTMLDivElement | null) => {
    frameRef.current = element
  }, [])
  return { inView, onFrameChange }
}

function useInkDrawingController({
  image,
  paths,
  fill,
  sequence,
  video,
  initialComplete,
  onAnimationStart,
  inDialog
}: InkDrawingControllerOptions) {
  const { enabled } = useSiteMotionContext()
  const [speed, setSpeed] = useState(1)
  const [originalVisible, setOriginalVisible] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const [viewerOpen, setViewerOpen] = useState(false)
  const [viewerImage, setViewerImage] = useState<TattooImage>(image)
  const [originalElement, setOriginalElement] =
    useState<HTMLButtonElement | null>(null)
  const { inView, onFrameChange } = useDrawingInView(inDialog)
  const {
    clock,
    playback,
    phaseValue,
    timings,
    ready,
    failure,
    imageRef,
    svgRef,
    needleRef,
    finish,
    play
  } = useInkPlayback({
    enabled,
    inView,
    initialComplete,
    image,
    paths,
    fill,
    speed,
    onAnimationStart
  })
  const status = useInkSnapshot(playback)
  const phase = useInkSnapshot(phaseValue)
  const views = useTattooViews({
    sequence,
    image,
    visible: inView,
    interactive: isViewInteractive(status, viewerOpen)
  })
  const resetViews = views.reset

  const statusId = useId()
  const shadingMaskId = `${statusId}-shading`
  const colorMaskId = `${statusId}-color`
  const regionId = `${statusId}-region`
  const inkDepthId = `${statusId}-ink-depth`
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

  function replay() {
    resetViews()
    setOriginalVisible(false)
    setResetKey(value => value + 1)
    play()
  }

  function showOriginal() {
    resetViews()
    finish()
    setOriginalVisible(true)
  }

  function showViewer() {
    finish()
    if (inDialog) {
      setOriginalVisible(true)
      return
    }
    setViewerImage({ ...image, ...displayed })
    setViewerOpen(true)
  }

  function showRecordedViews() {
    setOriginalVisible(false)
    resetViews()
    setResetKey(value => value + 1)
  }

  const changeSpeed = (values: number[]) => setSpeed(values[0] ?? 1)

  const closeViewer = () => setViewerOpen(false)

  const returnFocus = () => originalElement?.focus({ preventScroll: true })

  const frame: Omit<InkDrawingFrameProps, 'children'> = {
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

  const surface: InkDrawingSurfaceProps = {
    image,
    displayed,
    fill,
    paths,
    timings,
    clock,
    photoOpacity,
    surfaceOpacity,
    contoursOpacity,
    showSketch,
    svgVisibility,
    overlayVisibility,
    exploring,
    enhanceBlacks: !video,
    depthVisibility,
    regionId,
    shadingMaskId,
    colorMaskId,
    inkDepthId,
    imageRef,
    svgRef,
    needleRef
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
    originalElement,
    setOriginalElement,
    returnFocus,
    closeViewer,
    viewerImage
  }
}

export default useInkDrawingController
