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

function setStrokeComplete(path: SVGPathElement) {
  path.style.strokeDashoffset = '0'
  path.style.opacity = '1'
}

function hideNeedle(needle: SVGGElement | null) {
  if (needle) needle.style.opacity = '0'
}

function positionNeedle(
  needle: SVGGElement,
  path: SVGPathElement,
  active: ActiveInkStroke
) {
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

export function createInkRenderer(
  svg: SVGSVGElement,
  strokeWidth: number
): InkRenderer {
  if (!Number.isFinite(strokeWidth) || strokeWidth <= 0)
    throw new Error('Invalid fill width')

  const region = svg.querySelector<SVGPathElement>('[data-ink-region]')
  if (!region || region.getTotalLength() <= 0)
    throw new Error('Tattoo region is unavailable')

  const outlines = Array.from(
    svg.querySelectorAll<SVGPathElement>('[data-ink-stroke="outline"]')
  )
  const shading = Array.from(
    svg.querySelectorAll<SVGPathElement>('[data-ink-stroke="shading"]')
  )
  const color = Array.from(
    svg.querySelectorAll<SVGPathElement>('[data-ink-stroke="color"]')
  )
  const paths = [...outlines, ...shading, ...color]
  const lengths = (strokes: SVGPathElement[]) =>
    strokes.map(path => path.getTotalLength())
  const timings = [
    ...createInkTimeline(lengths(outlines)),
    ...createInkTimeline(lengths(shading), OUTLINE_END, SHADING_END),
    ...createInkTimeline(lengths(color), SHADING_END, COLOR_END)
  ]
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
