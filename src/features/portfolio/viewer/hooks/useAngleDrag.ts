import type { PointerEvent } from 'react'
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'

type AngleDragOptions = {
  enabled: boolean
  onStart: () => void
  onChange: (deltaX: number, width: number) => void
  onEnd: (pointerType: string) => void
  onCancel: () => void
}

type DragSession = {
  id: number
  pointerType: string
  target: HTMLElement
  x: number
  y: number
  width: number
  dragging: boolean
  onBlur: () => void
}

const useAngleDrag = (options: AngleDragOptions) => {
  const latest = useRef(options)
  const session = useRef<DragSession | null>(null)

  useLayoutEffect(() => {
    latest.current = options
  }, [options])

  const finish = useCallback((pointerId?: number, completed = false) => {
    const current = session.current
    if (!current || (pointerId !== undefined && current.id !== pointerId))
      return

    window.removeEventListener('blur', current.onBlur)
    session.current = null
    try {
      if (current.target.hasPointerCapture(current.id))
        current.target.releasePointerCapture(current.id)
    } catch {
      // The browser may already have released capture during cancellation.
    }

    if (!current.dragging) return
    if (completed) latest.current.onEnd(current.pointerType)
    else latest.current.onCancel()
  }, [])

  const cancel = useCallback(() => finish(), [finish])

  useEffect(() => {
    if (!options.enabled) cancel()
  }, [options.enabled, cancel])
  useEffect(() => cancel, [cancel])

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (
      !latest.current.enabled ||
      !event.isPrimary ||
      (event.pointerType === 'mouse' && event.button !== 0)
    )
      return
    cancel()
    const nextSession: DragSession = {
      id: event.pointerId,
      pointerType: event.pointerType,
      target: event.currentTarget,
      x: event.clientX,
      y: event.clientY,
      width: event.currentTarget.getBoundingClientRect().width,
      dragging: false,
      onBlur: cancel
    }
    session.current = nextSession
    window.addEventListener('blur', cancel)
    latest.current.onStart()
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const current = session.current
    if (!current || current.id !== event.pointerId || !latest.current.enabled)
      return
    const deltaX = event.clientX - current.x
    const deltaY = event.clientY - current.y
    if (!current.dragging) {
      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 8) return
      if (Math.abs(deltaY) > Math.abs(deltaX)) {
        cancel()
        return
      }
      current.dragging = true
      if (event.pointerType === 'mouse')
        current.target.setPointerCapture(current.id)
    }
    event.preventDefault()
    latest.current.onChange(deltaX, current.width)
  }

  const onPointerUp = (event: PointerEvent<HTMLElement>) =>
    finish(event.pointerId, true)

  const onPointerCancel = (event: PointerEvent<HTMLElement>) =>
    finish(event.pointerId)

  return {
    cancel,
    pointerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture: onPointerCancel
    }
  }
}

export default useAngleDrag
