import { describe, expect, it } from 'vite-plus/test'
import { getInkStrokeAtCursor } from '../../../src/features/portfolio/utils/ink-timeline'
import { createInkRenderer } from '../../../src/features/portfolio/viewer/ink/ink-renderer'

const makePath = (pass: string): SVGPathElement => {
  return {
    dataset: { inkStroke: pass },
    style: { strokeDashoffset: '1', opacity: '0' },
    getTotalLength: () => 100,
    getPointAtLength: (distance: number) => ({
      x: distance,
      y: distance * 2
    })
  } as unknown as SVGPathElement
}

const makeSvg = () => {
  const region = { getTotalLength: () => 100 }
  const outlines = [makePath('outline'), makePath('outline')]
  const shading = [makePath('shading'), makePath('shading')]
  const color = [makePath('color'), makePath('color')]
  const svg = {
    querySelector: () => region,
    querySelectorAll: (selector: string) => {
      if (selector.includes('outline')) return outlines
      if (selector.includes('shading')) return shading
      return color
    }
  } as unknown as SVGSVGElement
  const needle = {
    dataset: {} as DOMStringMap,
    style: { opacity: '0' },
    setAttribute: (name: string, value: string) => {
      attributes[name] = value
    }
  } as unknown as SVGGElement
  const attributes: Record<string, string> = {}
  return { svg, outlines, shading, color, needle, attributes }
}

describe('ink stroke cursor', () => {
  it('keeps travel gaps hidden and jumps directly to the active later stroke', () => {
    const timings = [
      { start: 0, end: 1, length: 10 },
      { start: 1.1, end: 2, length: 20 },
      { start: 3, end: 4, length: 30 }
    ]

    expect(getInkStrokeAtCursor(1.05, timings)).toEqual({
      cursor: 1,
      active: null
    })
    expect(getInkStrokeAtCursor(3.5, timings)).toEqual({
      cursor: 2,
      active: { index: 2, progress: 0.5, length: 30 }
    })
  })
})

describe('ink renderer', () => {
  it('completes skipped strokes across passes and leaves completed paths untouched', () => {
    const { svg, outlines, shading, color, needle, attributes } = makeSvg()
    const renderer = createInkRenderer(svg, 2)

    renderer.render(6, needle)

    for (const path of outlines) {
      expect(path.style.strokeDashoffset).toBe('0')
      expect(path.style.opacity).toBe('1')
    }
    expect(shading[0].style.strokeDashoffset).toBe('0')
    expect(shading[0].style.opacity).toBe('1')
    expect(shading[1].style.opacity).toBe('1')
    expect(color.every(path => path.style.opacity === '0')).toBe(true)
    expect(needle.dataset.stroke).toBe('3')
    expect(needle.dataset.pass).toBe('shading')
    expect(Number(needle.dataset.distance)).toBeGreaterThan(0)
    expect(attributes.transform).toContain('translate(')

    outlines[0].style.opacity = '0.25'
    renderer.render(9, needle)
    expect(outlines[0].style.opacity).toBe('0.25')
  })

  it('hides the needle at the phase boundary and reset restores hidden paths and cursor', () => {
    const { svg, outlines, shading, color, needle } = makeSvg()
    const renderer = createInkRenderer(svg, 2)

    renderer.render(11, needle)
    expect(needle.style.opacity).toBe('0')
    expect(color.every(path => path.style.opacity === '1')).toBe(true)

    renderer.reset()
    expect(
      [...outlines, ...shading, ...color].every(
        path =>
          path.style.strokeDashoffset === '1' && path.style.opacity === '0'
      )
    ).toBe(true)

    renderer.render(0, needle)
    expect(needle.dataset.stroke).toBe('0')
    expect(needle.dataset.pass).toBe('outline')
    expect(needle.style.opacity).toBe('1')
  })
})
