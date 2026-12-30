import type { TattooImage } from '../../types'
import type { TattooViewFrame, TattooViewSequence } from '../../utils/ink-views'

const MAX_ACTIVE_VIEW_LOADS = 2
const MAX_CACHED_VIEW_IMAGES = 8

export type ViewSessionState = {
  key: string
  frame: TattooViewFrame
  index: number
  ready: boolean
  loading: boolean
  error: string | null
}

type ViewSessionContext = {
  key: string
  visible: boolean
  interactive: boolean
  displayedIndex: number
}

type ViewSessionOptions = {
  key: string
  base: TattooImage
  sequence: TattooViewSequence
  initialIndex: number
  getContext: () => ViewSessionContext
  onStateChange: (patch: Partial<ViewSessionState>) => void
}

export type ViewSession = {
  select: (index: number, isDrag?: boolean) => void
  freeze: (dragOnly?: boolean) => void
  dispose: () => void
}

export function createViewSession({
  key,
  base,
  sequence,
  initialIndex,
  getContext,
  onStateChange
}: ViewSessionOptions): ViewSession {
  const reference = sequence.referenceIndex
  let disposed = false
  let failed = false
  let wanted = initialIndex
  let wantedDrag = false
  let wantedInteractive = false

  const cache = new Map<number, HTMLImageElement>()
  const active = new Map<number, HTMLImageElement>()
  const decoded = new Set<number>()
  const queue = [
    wanted,
    ...sequence.frames
      .map((_, index) => index)
      .filter(index => index !== wanted)
  ]

  const touch = (index: number, element: HTMLImageElement) => {
    cache.delete(index)
    cache.set(index, element)
    if (cache.size > MAX_CACHED_VIEW_IMAGES) {
      const oldest = cache.keys().next().value
      if (oldest !== undefined) cache.delete(oldest)
    }
  }

  const show = (index: number) => {
    const context = getContext()
    if (!context.visible || context.key !== key) return
    if (wantedInteractive && !context.interactive) return
    const element = cache.get(index)
    if (!element) return
    touch(index, element)
    onStateChange({ key, index, frame: sequence.frames[index] })
  }

  const stop = () => {
    for (const element of active.values()) {
      element.removeAttribute('srcset')
      element.removeAttribute('src')
    }
    active.clear()
    cache.clear()
    queue.length = 0
  }

  const load = (index: number) => {
    const frame = sequence.frames[index]
    const element = new Image()
    active.set(index, element)
    element.decoding = 'async'
    if (base.sizes) element.sizes = base.sizes
    if (frame.srcSet) element.srcset = frame.srcSet
    element.src = frame.src

    void element
      .decode()
      .then(() => {
        if (disposed || failed) return
        if (!decodedDimensionsMatch(element, frame)) {
          throw new Error(
            'The view image dimensions do not match the original.'
          )
        }
        active.delete(index)
        touch(index, element)
        decoded.add(index)
        if (wanted === index) show(index)
        pump()
      })
      .catch(() => {
        if (disposed || failed) return
        failed = true
        stop()
        onStateChange({
          key,
          frame: base,
          index: reference,
          ready: false,
          loading: false,
          error: 'Unable to load these views. The original photograph is shown.'
        })
      })
  }

  const pump = () => {
    if (disposed || failed) return
    while (active.size < MAX_ACTIVE_VIEW_LOADS && queue.length) {
      const index = queue.shift()
      if (index === undefined || active.has(index) || cache.has(index)) continue
      load(index)
    }
    onStateChange({
      ready: decoded.size === sequence.frames.length,
      loading: active.size > 0 || queue.length > 0
    })
  }

  const select = (index: number, isDrag = false) => {
    if (
      disposed ||
      failed ||
      !Number.isInteger(index) ||
      !sequence.frames[index]
    )
      return
    wanted = index
    wantedDrag = isDrag
    wantedInteractive = true
    if (index === reference) onStateChange({ key, frame: base, index })
    if (cache.has(index)) show(index)
    else if (!active.has(index)) {
      const queued = queue.indexOf(index)
      if (queued !== -1) queue.splice(queued, 1)
      queue.unshift(index)
      pump()
    }
  }

  const freeze = (dragOnly = false) => {
    if (dragOnly && !wantedDrag) return
    // A late decode must not change the selected photo after a cancelled drag.
    wanted = getContext().displayedIndex
    wantedDrag = false
    wantedInteractive = false
  }

  pump()

  return {
    select,
    freeze,
    dispose() {
      if (disposed) return
      disposed = true
      stop()
    }
  }
}

function decodedDimensionsMatch(
  element: HTMLImageElement,
  frame: TattooViewFrame
) {
  if (!element.naturalWidth || !element.naturalHeight) return false
  if (frame.srcSet) {
    return (
      Math.abs(
        element.naturalWidth / element.naturalHeight -
          frame.width / frame.height
      ) < 0.01
    )
  }
  return (
    element.naturalWidth === frame.width &&
    element.naturalHeight === frame.height
  )
}
