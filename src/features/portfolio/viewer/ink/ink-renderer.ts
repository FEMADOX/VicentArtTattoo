import {
  COLOR_END,
  createInkTimeline,
  getInkStrokeAtCursor,
  OUTLINE_END,
  SHADING_END
} from '../../utils/ink-timeline'

type InkRenderer = {
  render: (time: number, needle: SVGGElement | null) => void
  reset: () => void
  hideNeedle: (needle: SVGGElement | null) => void
}

type ActiveInkStroke = {
  index: number
  progress: number
  length: number
}

const setStrokeComplete = (path: SVGPathElement) => {
  path.style.strokeDashoffset = '0'
  path.style.opacity = '1'
}

const hideNeedle = (needle: SVGGElement | null) => {
  if (needle) needle.style.opacity = '0'
}

const positionNeedle = (
  needle: SVGGElement,
  path: SVGPathElement,
  active: ActiveInkStroke
) => {
  const distance = active.progress * active.length
  const point = path.getPointAtLength(distance)
  const next = path.getPointAtLength(Math.min(active.length, distance + 1))
  const angle = (Math.atan2(next.y - point.y, next.x - point.x) * 180) / Math.PI
  needle.setAttribute(
    'transform',
    `translate(${point.x} ${point.y}) rotate(${angle})`
  )
  needle.dataset.stroke = String(active.index)
  needle.dataset.distance = String(distance)
  needle.dataset.pass = path.dataset.inkStroke
  needle.style.opacity = '1'
}

export const createInkRenderer = (
  svg: SVGSVGElement,
  strokeWidth: number
): InkRenderer => {
  if (!Number.isFinite(strokeWidth) || strokeWidth <= 0)
    throw new Error('Invalid fill width')

  const region = svg.querySelector<SVGPathElement>('[data-ink-region]')
  if (!region || region.getTotalLength() <= 0)
    throw new Error('Tattoo region is unavailable')

  const groups = [
    { kind: 'outline', start: 0, end: OUTLINE_END },
    { kind: 'shading', start: OUTLINE_END, end: SHADING_END },
    { kind: 'color', start: SHADING_END, end: COLOR_END }
  ].map(({ kind, start, end }) => {
    const paths = Array.from(
      svg.querySelectorAll<SVGPathElement>(`[data-ink-stroke="${kind}"]`)
    )
    const lengths = paths.map(path => path.getTotalLength())
    return { paths, timings: createInkTimeline(lengths, start, end) }
  })
  const paths = groups.flatMap(group => group.paths)
  const timings = groups.flatMap(group => group.timings)
  let cursor = 0

  return {
    render(time, needle) {
      const update = getInkStrokeAtCursor(time, timings, cursor)
      for (let index = cursor; index < update.cursor; index += 1) {
        const completedPath = paths[index]
        if (completedPath) setStrokeComplete(completedPath)
      }
      cursor = update.cursor

      const active = update.active
      const path = active ? paths[active.index] : undefined
      if (!active || !path) {
        hideNeedle(needle)
        return
      }

      path.style.strokeDashoffset = String(1 - active.progress)
      path.style.opacity = active.progress > 0 ? '1' : '0'
      if (needle) positionNeedle(needle, path, active)
    },
    reset() {
      cursor = 0
      for (const path of paths) {
        path.style.strokeDashoffset = '1'
        path.style.opacity = '0'
      }
    },
    hideNeedle
  }
}
