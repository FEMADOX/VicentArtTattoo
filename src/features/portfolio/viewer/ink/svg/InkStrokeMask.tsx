import type { InkFillPattern } from '@/features/portfolio/utils/ink-drawing'
import DrawingStroke from './DrawingStroke'

type InkStrokeMaskProps = {
  id: string
  regionId: string
  width: number
  height: number
  fill: InkFillPattern
  pass: 'shading' | 'color'
}

const InkStrokeMask = ({
  id,
  regionId,
  width,
  height,
  fill,
  pass
}: InkStrokeMaskProps) => (
  <mask
    id={id}
    maskUnits="userSpaceOnUse"
    maskContentUnits="userSpaceOnUse"
    x={0}
    y={0}
    width={width}
    height={height}
  >
    <g clipPath={`url(#${regionId})`}>
      {fill.paths.map(d => (
        <DrawingStroke key={d} d={d} pass={pass} width={fill.strokeWidth} />
      ))}
    </g>
  </mask>
)

export default InkStrokeMask
