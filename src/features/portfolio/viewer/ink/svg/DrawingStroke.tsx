type DrawingStrokeProps = {
  d: string
  pass: 'outline' | 'shading' | 'color'
  width: number
}

const DrawingStroke = ({ d, pass, width }: DrawingStrokeProps) => (
  <path
    d={d}
    data-ink-stroke={pass}
    fill="none"
    stroke={pass === 'outline' ? '#171717' : '#fff'}
    strokeWidth={width}
    vectorEffect={pass === 'outline' ? 'non-scaling-stroke' : undefined}
    strokeLinecap="round"
    strokeLinejoin="round"
    pathLength={1}
    strokeDasharray="1"
    strokeDashoffset="1"
    style={{ opacity: 0 }}
  />
)

export default DrawingStroke
