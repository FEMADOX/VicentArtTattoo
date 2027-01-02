import { animate, useMotionValue, useMotionValueEvent } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { InkPlaybackStatus } from '../../../utils/ink-presentation'
import type { InkPhase } from '../../../utils/ink-timeline'
import { getInkPhase, INK_DURATION } from '../../../utils/ink-timeline'
import { createInkRenderer } from '../ink-renderer'
import useSnapshot from './useSnapshot'

type InkPlaybackOptions = {
  enabled: boolean
  inView: boolean
  initialComplete?: boolean | undefined
  strokeWidth: number
  speed: number
  onAnimationStart?: (() => void) | undefined
}

type InkPreparation = ReturnType<typeof createInkRenderer> | Error | null

const usePlayback = ({
  enabled,
  inView,
  initialComplete = false,
  strokeWidth,
  speed,
  onAnimationStart
}: InkPlaybackOptions) => {
  const imageRef = useRef<HTMLImageElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const needleRef = useRef<SVGGElement>(null)
  const animationRef = useRef<{
    stop: () => void
    speed: number
  } | null>(null)
  const startedRef = useRef(initialComplete)
  const initialTime = enabled && !initialComplete ? 0 : INK_DURATION
  const clock = useMotionValue(initialTime)
  const playback = useMotionValue<InkPlaybackStatus>(
    initialTime === 0 ? 'waiting' : 'complete'
  )
  const phaseValue = useMotionValue<InkPhase>(getInkPhase(initialTime))
  const [preparation, setPreparation] = useState<InkPreparation>(null)
  const renderer = preparation instanceof Error ? null : preparation
  const failure = preparation instanceof Error ? preparation : null
  const ready = renderer !== null
  const status = useSnapshot(playback)
  const phase = useSnapshot(phaseValue)

  const stopAnimation = useCallback(() => {
    animationRef.current?.stop()
    animationRef.current = null
  }, [])

  const markStarted = useCallback(() => {
    if (startedRef.current) return
    onAnimationStart?.()
    startedRef.current = true
  }, [onAnimationStart])

  useEffect(() => {
    if (animationRef.current) animationRef.current.speed = speed
  }, [speed])

  const finish = useCallback(() => {
    stopAnimation()
    renderer?.hideNeedle(needleRef.current)
    markStarted()
    playback.set('complete')
    clock.set(INK_DURATION)
  }, [clock, markStarted, playback, renderer, stopAnimation])

  const play = useCallback(() => {
    if (!enabled || !renderer) return

    const currentStatus = playback.get()
    if (currentStatus === 'complete') {
      renderer.reset()
      clock.set(0)
      startedRef.current = false
      playback.set('waiting')
    }

    if (!inView || animationRef.current) return

    if (currentStatus !== 'playing') {
      markStarted()
      playback.set('playing')
    }

    const elapsed = clock.get()
    if (elapsed >= INK_DURATION) {
      finish()
      return
    }

    animationRef.current = animate(clock, INK_DURATION, {
      duration: INK_DURATION - elapsed,
      ease: 'linear',
      onComplete: () => {
        animationRef.current = null
        playback.set('complete')
      }
    })
    animationRef.current.speed = speed
  }, [clock, enabled, finish, inView, markStarted, playback, renderer, speed])

  useEffect(() => {
    if (!enabled || failure) finish()
    else if (!inView) stopAnimation()
    else if (playback.get() !== 'complete') play()
  }, [enabled, failure, finish, inView, play, playback, stopAnimation])

  useMotionValueEvent(clock, 'change', time => {
    const nextPhase = getInkPhase(time)
    const previousPhase = phaseValue.get()
    if (nextPhase !== previousPhase) phaseValue.set(nextPhase)
    if (playback.get() !== 'playing' || !renderer) return
    if (nextPhase === 'photo' && previousPhase === 'photo') return

    renderer.render(time, needleRef.current)
  })

  useEffect(() => {
    const photo = imageRef.current
    const svg = svgRef.current
    let cancelled = false

    const prepare = async () => {
      try {
        if (!photo || !svg) throw new Error('Drawing frame is unavailable')
        await photo.decode()
        if (cancelled) return
        setPreparation(createInkRenderer(svg, strokeWidth))
      } catch (error) {
        if (cancelled) return
        setPreparation(
          new Error('Unable to prepare the sketch', { cause: error })
        )
      }
    }

    setPreparation(null)
    void prepare()
    return () => {
      cancelled = true
      stopAnimation()
    }
  }, [stopAnimation, strokeWidth])

  return {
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
  }
}

export default usePlayback
