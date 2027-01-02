export const INK_DURATION = 12
export const OUTLINE_END = 3
export const SHADING_END = 8
export const COLOR_END = 11

export type InkPhase = 'outline' | 'shading' | 'color' | 'photo' | 'complete'
export type InkStrokeTiming = {
  start: number
  end: number
  length: number
}

export const createInkTimeline = (
  lengths: readonly number[],
  start = 0,
  end = OUTLINE_END
): InkStrokeTiming[] => {
  const duration = end - start
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    throw new Error('Timeline bounds must have a finite positive span')
  }
  if (
    lengths.length === 0 ||
    lengths.some(length => !Number.isFinite(length) || length <= 0)
  ) {
    throw new Error('Sketch paths must have a finite positive length')
  }
  const total = lengths.reduce((sum, length) => sum + length, 0)
  if (!Number.isFinite(total))
    throw new Error('Sketch length exceeds the supported range')
  const gap = Math.min(0.025, duration / (lengths.length * 4))
  const drawingTime = duration - gap * (lengths.length - 1)
  let cursor = start
  return lengths.map((length, index) => {
    const strokeStart = cursor
    const strokeEnd =
      index === lengths.length - 1
        ? end
        : strokeStart + (drawingTime * length) / total
    cursor = strokeEnd + gap
    return { start: strokeStart, end: strokeEnd, length }
  })
}

export const getInkPhase = (time: number): InkPhase => {
  if (time < OUTLINE_END) return 'outline'
  if (time < SHADING_END) return 'shading'
  if (time < COLOR_END) return 'color'
  if (time < INK_DURATION) return 'photo'
  return 'complete'
}

export const getStrokeProgress = (
  time: number,
  timing: InkStrokeTiming
): number => {
  return Math.min(
    1,
    Math.max(0, (time - timing.start) / (timing.end - timing.start))
  )
}

export const getInkStrokeAtCursor = (
  time: number,
  timings: readonly InkStrokeTiming[],
  cursor = 0
) => {
  let index = Math.max(0, Math.min(cursor, timings.length))
  while (index < timings.length && time >= timings[index].end) index += 1
  const timing = timings[index]
  return {
    cursor: index,
    active:
      timing && time >= timing.start
        ? {
            index,
            progress: getStrokeProgress(time, timing),
            length: timing.length
          }
        : null
  }
}

export const getActiveInkStroke = (
  time: number,
  timings: readonly InkStrokeTiming[],
  cursor = 0
) => {
  return getInkStrokeAtCursor(time, timings, cursor).active
}
