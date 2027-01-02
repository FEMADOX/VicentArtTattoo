import { useInView } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { TattooImage } from '../../types'
import {
  clampVideoPosition,
  isTattooVideoConfig,
  type TattooVideoConfig
} from '../../utils/video-view'
import { createTattooVideoSession } from './tattoo-video-session'
import type { TattooVideoSession } from './types'

type TattooVideoPlaybackOptions = {
  video: TattooVideoConfig
  image: TattooImage
  onFrameChange?: ((element: HTMLDivElement | null) => void) | undefined
  complete: boolean
  reducedMotion: boolean
}

const useTattooVideoPlayback = ({
  video,
  image,
  onFrameChange,
  complete,
  reducedMotion
}: TattooVideoPlaybackOptions) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const overlayRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const setFrameRef = useCallback(
    (element: HTMLDivElement | null) => {
      frameRef.current = element
      onFrameChange?.(element)
    },
    [onFrameChange]
  )
  const sessionRef = useRef<TattooVideoSession | null>(null)
  const positionRef = useRef(0)
  const reducedRef = useRef(reducedMotion)
  const completeRef = useRef(complete)
  const pointerRequestRef = useRef(0)
  const visible = useInView(frameRef, { once: true, amount: 0.25 })
  const [attempt, setAttempt] = useState(0)
  const failedAttemptRef = useRef<number | null>(null)
  const [state, setState] = useState<'waiting' | 'loading' | 'ready' | Error>(
    'waiting'
  )
  const [transition, setTransition] = useState<'idle' | 'holding' | 'fading'>(
    'idle'
  )
  const [position, setPosition] = useState(0)
  const [time, setTime] = useState(video.referenceTime)
  const interactive = complete && state === 'ready'

  const cancelPositionRequest = useCallback(() => {
    if (pointerRequestRef.current)
      cancelAnimationFrame(pointerRequestRef.current)
    pointerRequestRef.current = 0
  }, [])

  useEffect(() => {
    completeRef.current = complete
    reducedRef.current = reducedMotion
    cancelPositionRequest()
    if (reducedMotion) sessionRef.current?.clearTransition()
  }, [complete, reducedMotion, cancelPositionRequest])

  const commitPosition = useCallback(() => {
    cancelPositionRequest()
    setPosition(positionRef.current)
    sessionRef.current?.seek(positionRef.current)
  }, [cancelPositionRequest])

  const updatePosition = useCallback(
    (value: number) => {
      positionRef.current = clampVideoPosition(value)
      if (pointerRequestRef.current) return
      pointerRequestRef.current = requestAnimationFrame(() => {
        pointerRequestRef.current = 0
        commitPosition()
      })
    },
    [commitPosition]
  )

  const resetView = useCallback(() => {
    sessionRef.current?.clearTransition()
    updatePosition(0)
  }, [updatePosition])

  useEffect(() => {
    const element = videoRef.current
    const frame = frameRef.current
    if (!visible || !element || !frame) return
    if (attempt > 0) setState('loading')
    if (!isTattooVideoConfig(video)) {
      let active = true
      queueMicrotask(() => {
        if (active) setState(new Error('Invalid recorded views configuration'))
      })
      return () => {
        active = false
      }
    }

    const sortedSources = [...video.sources].sort(
      (first, second) => first.width - second.width
    )
    const preferredWidth = window.matchMedia('(max-width: 639px)').matches
      ? 480
      : 720
    const source =
      sortedSources.find(candidate => candidate.width >= preferredWidth) ??
      sortedSources[sortedSources.length - 1]
    if (!source) return

    const session = createTattooVideoSession({
      element,
      overlay: overlayRef.current,
      video,
      imageWidth: image.width,
      imageHeight: image.height,
      source: source.src,
      position: positionRef.current,
      isComplete: () => completeRef.current,
      isReducedMotion: () => reducedRef.current,
      onStateChange: nextState => {
        if (nextState === 'loading' && failedAttemptRef.current === attempt)
          return
        if (nextState instanceof Error) failedAttemptRef.current = attempt
        setState(nextState)
      },
      onTimeChange: setTime,
      onTransitionChange: setTransition
    })
    sessionRef.current = session

    return () => {
      if (sessionRef.current === session) sessionRef.current = null
      session.dispose()
    }
  }, [attempt, image.height, image.width, video, visible])

  useEffect(() => cancelPositionRequest, [cancelPositionRequest])

  const flushPosition = useCallback(() => {
    if (pointerRequestRef.current) commitPosition()
  }, [commitPosition])

  const cancelPosition = useCallback(() => {
    cancelPositionRequest()
    const appliedPosition = sessionRef.current?.cancelSeek()
    if (appliedPosition === undefined) return
    positionRef.current = appliedPosition
    setPosition(appliedPosition)
  }, [cancelPositionRequest])

  const retry = () => {
    failedAttemptRef.current = null
    setAttempt(value => value + 1)
  }

  return {
    videoRef,
    overlayRef,
    frameRef: setFrameRef,
    frameElementRef: frameRef,
    positionRef,
    position,
    time,
    state,
    transition,
    interactive,
    updatePosition,
    resetView,
    flushPosition,
    cancelPosition,
    retry
  }
}

export default useTattooVideoPlayback
