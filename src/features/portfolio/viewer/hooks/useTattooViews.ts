import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import type { TattooImage } from '../../types'
import type { TattooViewSequence } from '../../utils/ink-views'
import { getViewIndex, validateTattooSequence } from '../../utils/ink-views'
import type { ViewSession, ViewSessionState } from './types'
import useAngleDrag from './useAngleDrag'
import { createViewSession } from './view-session'

type ViewOptions = {
  sequence?: TattooViewSequence | undefined
  image: TattooImage
  visible: boolean
  interactive: boolean
}

const createBaseViewState = (
  key: string,
  image: TattooImage,
  index: number,
  error: string | null
): ViewSessionState => ({
  key,
  frame: image,
  index,
  ready: false,
  loading: false,
  error
})

const getValidation = (
  image: TattooImage,
  sequence: TattooViewSequence | undefined
) => (sequence ? validateTattooSequence(image, sequence) : null)

const getViewKey = (
  image: TattooImage,
  sequence: TattooViewSequence | undefined
) =>
  JSON.stringify([
    image.src,
    image.srcSet,
    image.sizes,
    image.width,
    image.height,
    sequence
  ])

const mergeViewState = (
  previous: ViewSessionState,
  patch: Partial<ViewSessionState>
) => {
  const next = { ...previous, ...patch }
  return previous.key === next.key &&
    previous.frame === next.frame &&
    previous.index === next.index &&
    previous.ready === next.ready &&
    previous.loading === next.loading &&
    previous.error === next.error
    ? previous
    : next
}

const useTattooViews = (options: ViewOptions) => {
  const { image, sequence, visible, interactive } = options
  const validation = getValidation(image, sequence)
  const key = getViewKey(image, sequence)
  const latest = useRef({ options, key, validation })
  useLayoutEffect(() => {
    latest.current = { options, key, validation }
  }, [options, key, validation])
  const [state, setState] = useState<ViewSessionState>(() =>
    createBaseViewState(key, image, sequence?.referenceIndex ?? 0, validation)
  )
  const displayed = useRef({ key: state.key, index: state.index })
  useLayoutEffect(() => {
    displayed.current = { key: state.key, index: state.index }
  }, [state.key, state.index])
  const controller = useRef<ViewSession | null>(null)
  const dragIndex = useRef(0)
  const raf = useRef<number | null>(null)
  const pending = useRef<number | null>(null)

  const cancelPointer = useCallback(() => {
    if (raf.current !== null) cancelAnimationFrame(raf.current)
    raf.current = null
    pending.current = null
  }, [])

  const flushPointer = useCallback(() => {
    raf.current = null
    const index = pending.current
    pending.current = null
    const current = latest.current
    if (
      index !== null &&
      current.options.visible &&
      current.options.interactive
    )
      controller.current?.select(index, true)
  }, [])

  const angleDrag = useAngleDrag({
    enabled: visible && interactive && Boolean(sequence) && !validation,
    onStart: () => {
      cancelPointer()
      dragIndex.current =
        state.key === key ? state.index : (sequence?.referenceIndex ?? 0)
    },
    onChange: (deltaX, width) => {
      const count = latest.current.options.sequence?.frames.length
      if (!count || width <= 0) return
      const x = ((dragIndex.current + 0.5) * width) / count + deltaX
      pending.current = getViewIndex(x, width, count)
      if (raf.current !== null) return
      raf.current = requestAnimationFrame(flushPointer)
    },
    onEnd: () => {
      const next = pending.current
      cancelPointer()
      if (next !== null) controller.current?.select(next)
    },
    onCancel: () => {
      cancelPointer()
      controller.current?.freeze(true)
    }
  })
  const clearDrag = angleDrag.cancel

  useEffect(() => {
    const current = latest.current
    const { image: base, sequence: views } = current.options
    const reference = views?.referenceIndex ?? 0
    const getDisplayedIndex = () =>
      displayed.current.key === key ? displayed.current.index : reference

    if (!visible || !views || current.validation) {
      if (current.key !== key) return
      setState(previous => ({
        ...previous,
        ...(previous.key !== key || current.validation
          ? { key, frame: base, index: reference }
          : {}),
        ready: false,
        loading: false,
        error: current.validation
      }))
      return
    }

    setState(previous => ({
      ...previous,
      ...(previous.key !== key ? { key, frame: base, index: reference } : {}),
      ready: false,
      loading: true,
      error: null
    }))

    const session = createViewSession({
      key,
      base,
      sequence: views,
      initialIndex: getDisplayedIndex(),
      getContext: () => {
        const latestOptions = latest.current
        return {
          key: latestOptions.key,
          visible: latestOptions.options.visible,
          interactive: latestOptions.options.interactive,
          displayedIndex: getDisplayedIndex()
        }
      },
      onStateChange: patch =>
        setState(previous => mergeViewState(previous, patch))
    })
    controller.current = session

    return () => {
      session.dispose()
      if (controller.current === session) controller.current = null
      cancelPointer()
      clearDrag()
    }
  }, [key, visible, cancelPointer, clearDrag])

  useEffect(() => {
    if (!visible || !interactive) {
      cancelPointer()
      clearDrag()
      controller.current?.freeze(false)
    }
  }, [visible, interactive, cancelPointer, clearDrag])

  const select = useCallback(
    (index: number) => {
      const current = latest.current
      if (
        !current.options.visible ||
        !current.options.interactive ||
        !current.options.sequence ||
        current.validation
      )
        return
      clearDrag()
      cancelPointer()
      controller.current?.select(index)
    },
    [cancelPointer, clearDrag]
  )

  const reset = useCallback(() => {
    cancelPointer()
    clearDrag()
    const current = latest.current
    const reference = current.options.sequence?.referenceIndex ?? 0
    controller.current?.select(reference)
    setState(previous => ({
      ...previous,
      key: current.key,
      frame: current.options.image,
      index: reference
    }))
  }, [cancelPointer, clearDrag])

  const current =
    state.key === key
      ? state
      : createBaseViewState(
          key,
          image,
          sequence?.referenceIndex ?? 0,
          validation
        )

  return {
    frame: validation ? image : current.frame,
    index: current.index,
    valid: Boolean(sequence && !validation && !current.error),
    ready: current.ready,
    loading: current.loading,
    error: current.error,
    select,
    reset,
    pointerHandlers: angleDrag.pointerHandlers
  }
}

export default useTattooViews
