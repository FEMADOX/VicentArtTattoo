import { ArrowLeft, ArrowRight, Grab, Hand } from 'lucide-react'
import {
  animate,
  useMotionValue,
  useReducedMotion,
  useTransform
} from 'motion/react'
import * as m from 'motion/react-m'
import { type RefObject, useEffect, useRef, useState } from 'react'
import cn from '@/lib/utils'

const hoverDelay = 900
const touchIdleDelay = 3000
const touchVisibleDuration = 4000
const initialOpenHold = 0.4
const betweenGestures = 1
const dragStartsAt = 0.1
const dragEndsAt = 0.97
const releaseStartsAt = 1.09
const releaseEndsAt = 1.19
const returnEndsAt = 1.46

type HintTrigger = 'hover' | 'touch'

type VideoDragHintProps = {
  viewerRef: RefObject<HTMLDivElement | null>
  ready: boolean
}

const VideoDragHint = ({ viewerRef, ready }: VideoDragHintProps) => {
  const hintRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const [hintTrigger, setHintTrigger] = useState<HintTrigger | null>(null)
  const visible = ready && hintTrigger !== null
  const repeatGesture = hintTrigger === 'hover'
  const gestureTime = useMotionValue(0)
  const handOffset = useTransform(
    gestureTime,
    [dragStartsAt, 0.5, dragEndsAt, releaseEndsAt, returnEndsAt],
    [0, -16, 16, 16, 0]
  )
  const gripOpacity = useTransform(
    gestureTime,
    [0, dragStartsAt, releaseStartsAt, releaseEndsAt],
    [0, 1, 1, 0]
  )
  const openOpacity = useTransform(gripOpacity, opacity => 1 - opacity)

  useEffect(() => {
    gestureTime.jump(0)
    if (!visible || reduceMotion) return
    const gesture = animate(gestureTime, returnEndsAt, {
      delay: initialOpenHold,
      duration: returnEndsAt,
      ease: 'linear',
      repeat: repeatGesture ? Number.POSITIVE_INFINITY : 0,
      repeatDelay: betweenGestures
    })
    return () => gesture.stop()
  }, [gestureTime, reduceMotion, repeatGesture, visible])

  useEffect(() => {
    const viewer = viewerRef.current
    const frame = hintRef.current?.parentElement
    if (!viewer || !frame) return

    const listeners = new AbortController()
    const { signal } = listeners
    const canHover = window.matchMedia('(hover: hover)').matches
    let hovering = false
    let usedTouchHint = false
    let timer: number | undefined

    function dismissHint() {
      window.clearTimeout(timer)
      setHintTrigger(null)
    }

    function scheduleHint(trigger: HintTrigger) {
      dismissHint()
      if (document.hidden) return
      timer = window.setTimeout(
        () => {
          setHintTrigger(trigger)
          if (trigger === 'touch') {
            timer = window.setTimeout(dismissHint, touchVisibleDuration)
          }
        },
        trigger === 'hover' ? hoverDelay : touchIdleDelay
      )
    }

    function startHover(event: PointerEvent) {
      if (!canHover || hovering || event.pointerType === 'touch') return
      hovering = true
      if (!event.buttons) scheduleHint('hover')
    }

    function endHover() {
      if (!canHover) return
      hovering = false
      dismissHint()
    }

    function interact() {
      usedTouchHint = true
      dismissHint()
    }

    function scheduleTouchHint() {
      if (!canHover && !usedTouchHint) scheduleHint('touch')
    }

    function resumeHint() {
      if (canHover && frame?.matches(':hover')) {
        hovering = true
        scheduleHint('hover')
      } else {
        scheduleTouchHint()
      }
    }

    frame.addEventListener('pointerenter', startHover, { signal })
    frame.addEventListener('pointermove', startHover, { signal })
    frame.addEventListener('pointerleave', endHover, { signal })
    viewer.addEventListener('pointerdown', interact, { capture: true, signal })
    viewer.addEventListener('keydown', interact, { capture: true, signal })
    viewer.addEventListener('click', interact, { capture: true, signal })
    window.addEventListener('scroll', scheduleTouchHint, {
      capture: true,
      signal
    })
    window.addEventListener('blur', dismissHint, { signal })
    document.addEventListener(
      'visibilitychange',
      () => {
        dismissHint()
        hovering = false
        if (!document.hidden) resumeHint()
      },
      { signal }
    )
    resumeHint()

    return () => {
      listeners.abort()
      window.clearTimeout(timer)
    }
  }, [viewerRef])

  return (
    <div
      aria-hidden="true"
      ref={hintRef}
      data-drag-hint
      data-visible={visible}
      className={cn(
        'pointer-events-none absolute inset-0 z-10 grid place-items-center bg-black/55 p-4 motion-safe:transition-opacity motion-safe:duration-150',
        visible ? 'opacity-100' : 'opacity-0'
      )}
    >
      <div className="grid justify-items-center gap-2 text-center text-white">
        <div className="flex w-28 items-center justify-between">
          <ArrowLeft className="size-4" strokeWidth={1.5} />
          <m.span
            data-drag-hint-hand
            className="relative block size-5"
            style={{ x: handOffset }}
          >
            <m.span
              data-drag-hint-open
              className="absolute inset-0"
              style={{ opacity: openOpacity }}
            >
              <Hand className="size-full" strokeWidth={1.5} />
            </m.span>
            <m.span
              data-drag-hint-grip
              className="absolute inset-0"
              style={{ opacity: gripOpacity }}
            >
              <Grab className="size-full" strokeWidth={1.5} />
            </m.span>
          </m.span>
          <ArrowRight className="size-4" strokeWidth={1.5} />
        </div>
        <span className="text-sm">Drag left or right</span>
      </div>
    </div>
  )
}

export default VideoDragHint
